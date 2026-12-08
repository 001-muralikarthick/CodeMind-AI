import asyncio
import json
import logging
import socket
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional
from urllib.parse import urlparse
import pymongo
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

logger = logging.getLogger("codemind.db")


class LocalCollection:
    """Thread-safe JSON-backed fallback collection when MongoDB is unavailable."""

    def __init__(self, name: str, storage_dir: Path):
        self.name = name
        self.file_path = storage_dir / f"{name}.json"
        self._items: List[Dict[str, Any]] = []
        self._load()

    def _load(self):
        if self.file_path.exists():
            try:
                self._items = json.loads(self.file_path.read_text(encoding="utf-8"))
            except Exception:
                self._items = []

    def _save(self):
        try:
            self.file_path.write_text(json.dumps(self._items, default=str, indent=2), encoding="utf-8")
        except Exception as exc:
            logger.warning("Failed persisting local collection %s: %s", self.name, exc)

    def _matches(self, doc: Dict[str, Any], query: Dict[str, Any]) -> bool:
        for k, v in query.items():
            if isinstance(v, dict):
                if "$regex" in v:
                    import re
                    flags = re.IGNORECASE if "i" in v.get("$options", "") else 0
                    if not re.search(v["$regex"], str(doc.get(k, "")), flags):
                        return False
                elif "$in" in v:
                    if doc.get(k) not in v["$in"]:
                        return False
            elif doc.get(k) != v:
                return False
        return True

    async def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        for doc in self._items:
            if self._matches(doc, query):
                return dict(doc)
        return None

    async def find_many(
        self,
        query: Optional[Dict[str, Any]] = None,
        sort_field: str = "createdAt",
        descending: bool = True,
        limit: int = 100,
    ) -> List[Dict[str, Any]]:
        q = query or {}
        matched = [dict(d) for d in self._items if self._matches(d, q)]
        matched.sort(key=lambda d: str(d.get(sort_field, "")), reverse=descending)
        return matched[:limit]

    async def insert_one(self, doc: Dict[str, Any]) -> Dict[str, Any]:
        clean = dict(doc)
        self._items.append(clean)
        self._save()
        return clean

    async def update_one(self, query: Dict[str, Any], update: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        for idx, doc in enumerate(self._items):
            if self._matches(doc, query):
                for k, v in update.items():
                    doc[k] = v
                self._items[idx] = doc
                self._save()
                return dict(doc)
        return None

    async def delete_one(self, query: Dict[str, Any]) -> bool:
        for idx, doc in enumerate(self._items):
            if self._matches(doc, query):
                self._items.pop(idx)
                self._save()
                return True
        return False

    async def count(self, query: Optional[Dict[str, Any]] = None) -> int:
        q = query or {}
        return sum(1 for d in self._items if self._matches(d, q))


class DatabaseManager:
    def __init__(self):
        self.client: Optional[AsyncIOMotorClient] = None
        self.db = None
        self.connected: bool = False
        self.mode: str = "local-fallback"
        self._local_collections: Dict[str, LocalCollection] = {}

    async def connect(self):
        uri = settings.MONGODB_URI

        def _probe_sync():
            if not uri.startswith("mongodb+srv://"):
                parsed = urlparse(uri)
                host = parsed.hostname or "127.0.0.1"
                port = parsed.port or 27017
                with socket.create_connection((host, port), timeout=1.2):
                    pass
            probe = pymongo.MongoClient(uri, serverSelectionTimeoutMS=1500, connectTimeoutMS=1500)
            try:
                probe.admin.command("ping")
            finally:
                probe.close()

        try:
            await asyncio.to_thread(_probe_sync)
            self.client = AsyncIOMotorClient(uri, serverSelectionTimeoutMS=2000)
            self.db = self.client[settings.MONGODB_DB_NAME]
            self.connected = True
            self.mode = "mongodb-atlas" if "mongodb+srv" in uri else "mongodb-local"
            # Ensure indexes
            await self.db["users"].create_index("email", unique=True)
            await self.db["users"].create_index("userId", unique=True)
            await self.db["projects"].create_index("projectId", unique=True)
            await self.db["analyses"].create_index("analysisId", unique=True)
            logger.info("[CodeMind DB] Connected (%s)", self.mode)
        except Exception as exc:
            self.client = None
            self.connected = False
            self.mode = "local-json-fallback"
            logger.warning("[CodeMind DB] MongoDB unreachable (%s). Using resilient local JSON store.", exc)

    async def close(self):
        if self.client:
            self.client.close()

    def _local(self, name: str) -> LocalCollection:
        if name not in self._local_collections:
            self._local_collections[name] = LocalCollection(name, settings.DATA_DIR)
        return self._local_collections[name]

    async def find_one(self, collection: str, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        if self.connected and self.db is not None:
            doc = await self.db[collection].find_one(query, {"_id": 0})
            return doc
        return await self._local(collection).find_one(query)

    async def find_many(
        self,
        collection: str,
        query: Optional[Dict[str, Any]] = None,
        sort_field: str = "createdAt",
        descending: bool = True,
        limit: int = 100,
    ) -> List[Dict[str, Any]]:
        if self.connected and self.db is not None:
            direction = -1 if descending else 1
            cursor = self.db[collection].find(query or {}, {"_id": 0}).sort(sort_field, direction).limit(limit)
            return await cursor.to_list(length=limit)
        return await self._local(collection).find_many(query, sort_field, descending, limit)

    async def insert_one(self, collection: str, doc: Dict[str, Any]) -> Dict[str, Any]:
        payload = dict(doc)
        now = datetime.now(timezone.utc).isoformat()
        payload.setdefault("createdAt", now)
        payload.setdefault("updatedAt", now)
        if self.connected and self.db is not None:
            await self.db[collection].insert_one(dict(payload))
            payload.pop("_id", None)
            return payload
        return await self._local(collection).insert_one(payload)

    async def update_one(self, collection: str, query: Dict[str, Any], update: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        patch = dict(update)
        patch["updatedAt"] = datetime.now(timezone.utc).isoformat()
        if self.connected and self.db is not None:
            doc = await self.db[collection].find_one_and_update(
                query,
                {"$set": patch},
                projection={"_id": 0},
                return_document=True,
            )
            return doc
        return await self._local(collection).update_one(query, patch)

    async def delete_one(self, collection: str, query: Dict[str, Any]) -> bool:
        if self.connected and self.db is not None:
            res = await self.db[collection].delete_one(query)
            return res.deleted_count > 0
        return await self._local(collection).delete_one(query)

    async def count(self, collection: str, query: Optional[Dict[str, Any]] = None) -> int:
        if self.connected and self.db is not None:
            return await self.db[collection].count_documents(query or {})
        return await self._local(collection).count(query)


db = DatabaseManager()
