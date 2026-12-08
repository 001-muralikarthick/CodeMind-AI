import ast
import hashlib
import json
import os
import re
import subprocess
import tempfile
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Set, Tuple

try:
    import tree_sitter_python as tspython
    import tree_sitter_javascript as tsjavascript
    from tree_sitter import Language, Parser

    PY_LANGUAGE = Language(tspython.language())
    JS_LANGUAGE = Language(tsjavascript.language())
    HAS_TREE_SITTER = True
except Exception:
    PY_LANGUAGE = None
    JS_LANGUAGE = None
    HAS_TREE_SITTER = False


SECRET_PATTERNS = [
    (re.compile(r"""(?:api[_-]?key|secret|password|token)\s*[:=]\s*['"][A-Za-z0-9_\-]{12,}['"]""", re.I),
     "Hardcoded Secret / Credential", "High", "Security"),
    (re.compile(r"mongodb\+srv://[^:\s]+:[^@\s]+@", re.I),
     "Exposed MongoDB Atlas Connection Credentials", "Critical", "Security"),
]

JS_BUG_PATTERNS = [
    (re.compile(r"\beval\s*\("), "Use of eval() executes arbitrary code and creates XSS/injection risk.", "High", "Security"),
    (re.compile(r"dangerouslySetInnerHTML"), "dangerouslySetInnerHTML used — ensure strict HTML sanitization to prevent XSS.", "Medium", "Security"),
    (re.compile(r"\.innerHTML\s*="), "Direct innerHTML assignment may allow DOM XSS if input is unsanitized.", "Medium", "Security"),
    (re.compile(r"==(?!=)"), "Loose equality '==' found; prefer strict '===' to avoid type coercion bugs.", "Low", "Code Quality"),
    (re.compile(r"catch\s*\([^)]*\)\s*\{\s*\}"), "Empty catch block silently swallows runtime exceptions.", "Medium", "Bug Risk"),
]


def _extract_python_ast(content: str, file_path: str) -> Tuple[Dict[str, Any], List[Dict[str, Any]]]:
    functions: List[str] = []
    classes: List[str] = []
    imports: List[str] = []
    issues: List[Dict[str, Any]] = []

    try:
        tree = ast.parse(content)
    except SyntaxError as exc:
        issues.append({
            "file": file_path,
            "line": exc.lineno or 1,
            "severity": "Critical",
            "category": "Syntax Error",
            "tool": "Python AST",
            "message": f"Python SyntaxError: {exc.msg}",
        })
        return {"functions": functions, "classes": classes, "imports": imports}, issues

    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            functions.append(node.name)
            line_span = (getattr(node, "end_lineno", node.lineno) or node.lineno) - node.lineno
            if line_span > 75:
                issues.append({
                    "file": file_path,
                    "line": node.lineno,
                    "severity": "Low",
                    "category": "Maintainability",
                    "tool": "Python AST",
                    "message": f"Function '{node.name}' is {line_span} lines long; consider splitting into smaller helpers.",
                })
            # Mutable default arguments check
            for default in node.args.defaults + node.args.kw_defaults:
                if isinstance(default, (ast.List, ast.Dict, ast.Set)):
                    issues.append({
                        "file": file_path,
                        "line": node.lineno,
                        "severity": "High",
                        "category": "Bug Risk",
                        "tool": "Python AST",
                        "message": f"Mutable default argument in function '{node.name}' can leak state across calls.",
                    })
        elif isinstance(node, ast.ClassDef):
            classes.append(node.name)
        elif isinstance(node, ast.Import):
            for alias in node.names:
                imports.append(alias.name)
        elif isinstance(node, ast.ImportFrom) and node.module:
            imports.append(node.module)
        elif isinstance(node, ast.ExceptHandler) and node.type is None:
            issues.append({
                "file": file_path,
                "line": node.lineno,
                "severity": "Medium",
                "category": "Bug Risk",
                "tool": "Python AST",
                "message": "Bare 'except:' catches SystemExit/KeyboardInterrupt; specify exception classes.",
            })
        elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in {"eval", "exec"}:
            issues.append({
                "file": file_path,
                "line": node.lineno,
                "severity": "High",
                "category": "Security",
                "tool": "Python AST",
                "message": f"Dangerous dynamic execution call '{node.func.id}()' detected.",
            })

    return {"functions": functions, "classes": classes, "imports": imports}, issues


def _extract_js_tree_sitter(content: str) -> Dict[str, Any]:
    functions: List[str] = []
    classes: List[str] = []
    imports: List[str] = []

    if HAS_TREE_SITTER and JS_LANGUAGE is not None:
        try:
            parser = Parser(JS_LANGUAGE)
            tree = parser.parse(content.encode("utf-8", errors="ignore"))
            root = tree.root_node

            def walk(node):
                ntype = node.type
                if ntype == "function_declaration":
                    name_node = node.child_by_field_name("name")
                    if name_node:
                        functions.append(name_node.text.decode("utf-8", errors="ignore"))
                elif ntype == "class_declaration":
                    name_node = node.child_by_field_name("name")
                    if name_node:
                        classes.append(name_node.text.decode("utf-8", errors="ignore"))
                elif ntype == "import_statement":
                    src = node.child_by_field_name("source")
                    if src:
                        imports.append(src.text.decode("utf-8", errors="ignore").strip("'\""))
                for child in node.children:
                    walk(child)

            walk(root)
        except Exception:
            pass

    # Supplement with ES module / CommonJS regex for arrow components & require()
    for m in re.finditer(r"(?:export\s+(?:default\s+)?)?(?:async\s+)?function\s+([A-Za-z0-9_$]+)", content):
        if m.group(1) not in functions:
            functions.append(m.group(1))
    for m in re.finditer(r"(?:const|let)\s+([A-Z][A-Za-z0-9_]*)\s*=\s*(?:async\s*)?\(", content):
        if m.group(1) not in functions:
            functions.append(m.group(1))
    for m in re.finditer(r"""(?:import\s+.*?\s+from\s+|require\s*\(\s*)['"]([^'"]+)['"]""", content):
        if m.group(1) not in imports:
            imports.append(m.group(1))

    return {"functions": functions, "classes": classes, "imports": imports}


def _run_ruff_on_python_files(py_files: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Safely runs Ruff linter on isolated temp files (static check only, zero execution)."""
    if not py_files:
        return []
    issues: List[Dict[str, Any]] = []
    try:
        with tempfile.TemporaryDirectory(prefix="codemind_ruff_") as tmpdir:
            tmp_root = Path(tmpdir)
            for f in py_files[:150]:
                target = (tmp_root / f["path"]).resolve()
                if not str(target).startswith(str(tmp_root.resolve())):
                    continue
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(f["content"], encoding="utf-8", errors="ignore")

            proc = subprocess.run(
                ["python", "-m", "ruff", "check", "--no-cache", "--output-format", "json", str(tmp_root)],
                capture_output=True,
                text=True,
                timeout=12,
            )
            raw = (proc.stdout or "").strip()
            if raw:
                findings = json.loads(raw)
                for item in findings[:80]:
                    abs_f = Path(item.get("filename", ""))
                    try:
                        rel_f = abs_f.relative_to(tmp_root).as_posix()
                    except Exception:
                        rel_f = abs_f.name
                    code = item.get("code", "RUFF")
                    sev = "High" if code.startswith(("E9", "F82", "S")) else "Medium" if code.startswith("F") else "Low"
                    issues.append({
                        "file": rel_f,
                        "line": item.get("location", {}).get("row", 1),
                        "severity": sev,
                        "category": f"Ruff ({code})",
                        "tool": "Ruff Linter",
                        "message": item.get("message", "Lint warning"),
                    })
    except Exception:
        pass
    return issues


def _detect_duplicates(files: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Finds duplicate normalized 6-line code windows across repository files."""
    buckets: Dict[str, List[Tuple[str, int, str]]] = defaultdict(list)
    window = 6

    for f in files:
        if f["language"] not in {"python", "javascript", "typescript", "java", "go"}:
            continue
        raw_lines = f["content"].splitlines()
        norm_lines = [re.sub(r"\s+", " ", ln.strip()) for ln in raw_lines]
        if len(norm_lines) < window:
            continue

        for i in range(0, len(norm_lines) - window + 1, 2):
            block = [l for l in norm_lines[i : i + window] if l and not l.startswith(("#", "//", "import ", "from "))]
            if len(block) < 4:
                continue
            joined = "\n".join(block)
            if len(joined) < 90:
                continue
            digest = hashlib.sha256(joined.encode("utf-8")).hexdigest()[:16]
            buckets[digest].append((f["path"], i + 1, "\n".join(raw_lines[i : i + window])))

    duplicates: List[Dict[str, Any]] = []
    seen_pairs: Set[Tuple[str, str]] = set()
    for _, occs in buckets.items():
        unique_files = {o[0] for o in occs}
        if len(occs) >= 2 and (len(unique_files) >= 2 or abs(occs[0][1] - occs[1][1]) >= 8):
            a, b = occs[0], occs[1]
            pair_key = tuple(sorted([f"{a[0]}:{a[1]}", f"{b[0]}:{b[1]}"]))
            if pair_key in seen_pairs:
                continue
            seen_pairs.add(pair_key)  # type: ignore
            duplicates.append({
                "fileA": a[0],
                "lineA": a[1],
                "fileB": b[0],
                "lineB": b[1],
                "linesCount": window,
                "snippet": a[2][:320],
            })
        if len(duplicates) >= 20:
            break
    return duplicates


def _parse_package_dependencies(files: List[Dict[str, Any]]) -> Dict[str, List[str]]:
    py_deps: List[str] = []
    js_deps: List[str] = []
    other_deps: List[str] = []

    for f in files:
        name = f["name"].lower()
        if name == "package.json":
            try:
                data = json.loads(f["content"])
                for sec in ("dependencies", "devDependencies"):
                    for pkg, ver in (data.get(sec) or {}).items():
                        js_deps.append(f"{pkg} ({ver})")
            except Exception:
                pass
        elif name == "requirements.txt":
            for ln in f["content"].splitlines():
                clean = ln.strip()
                if clean and not clean.startswith("#"):
                    py_deps.append(clean)
        elif name == "pyproject.toml":
            for m in re.finditer(r"""['"]([A-Za-z0-9_.\-]+(?:[>=<~!]+[^'"]+)?)['"]""", f["content"]):
                if len(m.group(1)) > 2:
                    py_deps.append(m.group(1))
        elif name in {"pom.xml", "go.mod", "cargo.toml"}:
            other_deps.append(f["path"])

    return {
        "python": sorted(set(py_deps))[:40],
        "javascript": sorted(set(js_deps))[:40],
        "otherManifests": other_deps,
    }


def _resolve_import_target(source_path: str, imp: str, all_paths: Set[str]) -> str:
    if not imp.startswith(".") and not imp.startswith("app.") and not imp.startswith("src."):
        return ""
    if imp.startswith("."):
        base_dir = os.path.dirname(source_path)
        joined = os.path.normpath(os.path.join(base_dir, imp)).replace("\\", "/")
        candidates = [
            joined,
            f"{joined}.js", f"{joined}.jsx", f"{joined}.ts", f"{joined}.tsx", f"{joined}.py",
            f"{joined}/index.js", f"{joined}/index.jsx", f"{joined}/__init__.py",
        ]
        for c in candidates:
            if c in all_paths:
                return c
    else:
        dotted = imp.replace(".", "/")
        for c in (f"{dotted}.py", f"backend/{dotted}.py", f"{dotted}/__init__.py"):
            if c in all_paths:
                return c
    return ""


def _build_architecture_graph(
    files: List[Dict[str, Any]],
    file_symbols: Dict[str, Dict[str, Any]],
) -> Dict[str, Any]:
    """Builds a structured React Flow nodes & edges graph showing real module relationships."""
    # Group or select up to 24 representative source files across layers
    code_files = [
        f for f in files
        if f["language"] in {"python", "javascript", "typescript", "json", "html"}
    ]
    code_files.sort(key=lambda f: f["lines"], reverse=True)
    selected = code_files[:24]
    selected_paths = {f["path"] for f in selected}
    all_paths = {f["path"] for f in files}

    layers: Dict[str, List[Dict[str, Any]]] = {
        "frontend": [],
        "api": [],
        "service": [],
        "data": [],
        "config": [],
    }

    for f in selected:
        p_low = f["path"].lower()
        if any(k in p_low for k in ("client/", "frontend/", "src/components", "src/pages", ".jsx", ".tsx", ".html")):
            layers["frontend"].append(f)
        elif any(k in p_low for k in ("route", "controller", "main.py", "app.py", "index.js", "server.js")):
            layers["api"].append(f)
        elif any(k in p_low for k in ("model", "schema", "database", "db.py", "db.js")):
            layers["data"].append(f)
        elif any(k in p_low for k in ("package.json", "requirements", ".env", "config", "vite.config")):
            layers["config"].append(f)
        else:
            layers["service"].append(f)

    nodes: List[Dict[str, Any]] = []
    edges: List[Dict[str, Any]] = []
    edge_ids: Set[str] = set()

    layer_x = {"frontend": 40, "api": 340, "service": 640, "data": 940, "config": 340}
    layer_colors = {
        "frontend": "#6366f1",
        "api": "#10b981",
        "service": "#a855f7",
        "data": "#f59e0b",
        "config": "#64748b",
    }

    for layer_name, items in layers.items():
        for idx, f in enumerate(items):
            y_pos = (480 + idx * 95) if layer_name == "config" else (40 + idx * 105)
            sym = file_symbols.get(f["path"], {})
            nodes.append({
                "id": f["path"],
                "position": {"x": layer_x[layer_name], "y": y_pos},
                "data": {
                    "label": f["name"],
                    "path": f["path"],
                    "layer": layer_name,
                    "language": f["language"],
                    "lines": f["lines"],
                    "functionsCount": len(sym.get("functions", [])),
                    "classesCount": len(sym.get("classes", [])),
                    "color": layer_colors[layer_name],
                },
            })

    # Real import edges
    for f in selected:
        sym = file_symbols.get(f["path"], {})
        for imp in sym.get("imports", []):
            target = _resolve_import_target(f["path"], imp, all_paths)
            if target and target in selected_paths and target != f["path"]:
                eid = f"{f['path']}->{target}"
                if eid not in edge_ids:
                    edge_ids.add(eid)
                    edges.append({
                        "id": eid,
                        "source": f["path"],
                        "target": target,
                        "label": "imports",
                        "animated": True,
                    })

    # If project has frontend and API nodes without direct import edges (HTTP boundary), connect entrypoint edges
    if not edges and layers["frontend"] and layers["api"]:
        fe_entry = layers["frontend"][0]["path"]
        api_entry = layers["api"][0]["path"]
        edges.append({
            "id": f"{fe_entry}->{api_entry}",
            "source": fe_entry,
            "target": api_entry,
            "label": "REST / HTTP",
            "animated": True,
        })
    if layers["api"] and layers["service"]:
        edges.append({
            "id": f"{layers['api'][0]['path']}->{layers['service'][0]['path']}",
            "source": layers["api"][0]["path"],
            "target": layers["service"][0]["path"],
            "label": "calls",
            "animated": False,
        })
    if layers["service"] and layers["data"]:
        edges.append({
            "id": f"{layers['service'][0]['path']}->{layers['data'][0]['path']}",
            "source": layers["service"][0]["path"],
            "target": layers["data"][0]["path"],
            "label": "persists",
            "animated": False,
        })

    return {"nodes": nodes, "edges": edges}


def analyze_repository_static(files: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Runs complete static AST, Ruff/JS linting, secret scan, duplicate scan, and dependency graph analysis."""
    languages: Dict[str, int] = defaultdict(int)
    total_lines = 0
    all_issues: List[Dict[str, Any]] = []
    file_symbols: Dict[str, Dict[str, Any]] = {}
    py_files: List[Dict[str, Any]] = []

    for f in files:
        lang = f["language"]
        languages[lang] += 1
        total_lines += f["lines"]
        content = f["content"]

        # Secret scan across all text files except .env.example
        if not f["name"].endswith(".example"):
            for rx, msg, sev, cat in SECRET_PATTERNS:
                for m in rx.finditer(content):
                    ln = content[: m.start()].count("\n") + 1
                    all_issues.append({
                        "file": f["path"],
                        "line": ln,
                        "severity": sev,
                        "category": cat,
                        "tool": "Secret Scanner",
                        "message": msg,
                    })

        if lang == "python":
            py_files.append(f)
            syms, ast_issues = _extract_python_ast(content, f["path"])
            file_symbols[f["path"]] = syms
            all_issues.extend(ast_issues)
        elif lang in {"javascript", "typescript"}:
            syms = _extract_js_tree_sitter(content)
            file_symbols[f["path"]] = syms
            for rx, msg, sev, cat in JS_BUG_PATTERNS:
                for m in rx.finditer(content):
                    ln = content[: m.start()].count("\n") + 1
                    all_issues.append({
                        "file": f["path"],
                        "line": ln,
                        "severity": sev,
                        "category": cat,
                        "tool": "Tree-sitter JS/Static",
                        "message": msg,
                    })
                    break
        else:
            file_symbols[f["path"]] = {"functions": [], "classes": [], "imports": []}

    ruff_issues = _run_ruff_on_python_files(py_files)
    all_issues.extend(ruff_issues)

    # Deduplicate same file+line+message
    seen_issue: Set[Tuple[str, int, str]] = set()
    unique_issues: List[Dict[str, Any]] = []
    for iss in all_issues:
        key = (iss["file"], iss["line"], iss["message"][:60])
        if key not in seen_issue:
            seen_issue.add(key)
            unique_issues.append(iss)

    severity_counts = {"Critical": 0, "High": 0, "Medium": 0, "Low": 0}
    for iss in unique_issues:
        s = iss.get("severity", "Low")
        severity_counts[s] = severity_counts.get(s, 0) + 1

    duplicates = _detect_duplicates(files)
    dependencies = _parse_package_dependencies(files)
    architecture_graph = _build_architecture_graph(files, file_symbols)

    penalty = (
        severity_counts["Critical"] * 12
        + severity_counts["High"] * 6
        + severity_counts["Medium"] * 2
        + severity_counts["Low"] * 0.5
        + len(duplicates) * 2
    )
    quality_score = max(35, min(100, round(100 - penalty)))

    structure_tree = [
        {
            "path": f["path"],
            "name": f["name"],
            "language": f["language"],
            "lines": f["lines"],
            "size": f["size"],
            "symbols": file_symbols.get(f["path"], {}),
        }
        for f in files
    ]

    return {
        "metrics": {
            "totalFiles": len(files),
            "totalLines": total_lines,
            "languages": dict(languages),
            "totalFunctions": sum(len(s.get("functions", [])) for s in file_symbols.values()),
            "totalClasses": sum(len(s.get("classes", [])) for s in file_symbols.values()),
        },
        "qualityScore": quality_score,
        "severityCounts": severity_counts,
        "bugs": unique_issues[:150],
        "duplicates": duplicates,
        "dependencies": dependencies,
        "architectureGraph": architecture_graph,
        "fileSymbols": file_symbols,
        "structureTree": structure_tree,
    }
