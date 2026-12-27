import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { AIService } from '../services/aiService.js';
import { AIVisionService } from '../services/aiVisionService.js';
import { CodeQualityService } from '../services/codeQualityService.js';
import { ModificationService } from '../services/modificationService.js';
import { enrichWithFullScaffold } from '../services/scaffoldService.js';
import { ProjectRepository } from '../models/Project.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../../server/.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../backend/.env') });

// Keep stdout strictly reserved for our JSON result marker so service console.logs go to stderr
console.log = (...args) => process.stderr.write(args.join(' ') + '\n');

async function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => resolve(data));
  });
}

async function main() {
  try {
    const raw = await readStdin();
    const payload = raw ? JSON.parse(raw) : {};
    const { action } = payload;

    let result;
    if (action === 'analyze') {
      let prompt = payload.prompt || '';
      let visualDesign = null;
      if (payload.screenshot) {
        try {
          visualDesign = await AIVisionService.analyzeScreenshot(payload.screenshot, prompt);
          if (!prompt.trim() && visualDesign?.suggestedPrompt) {
            prompt = visualDesign.suggestedPrompt;
          }
        } catch (err) {
          // ignore vision fallback errors cleanly
        }
      }
      result = AIService.analyzePromptRequirements(prompt);
      if (visualDesign) {
        result.visualDesign = visualDesign;
        result.hasScreenshot = true;
        if (visualDesign.detectedTitle) result.suggestedTitle = visualDesign.detectedTitle;
        if (visualDesign.detectedFeatures?.length) {
          const existingNames = new Set(result.detectedFeatures.map((f) => f.name.toLowerCase()));
          for (const feat of visualDesign.detectedFeatures) {
            if (!existingNames.has(feat.name.toLowerCase())) {
              result.detectedFeatures.unshift(feat);
            }
          }
        }
      }
    } else if (action === 'analyze-screenshot') {
      result = await AIVisionService.analyzeScreenshot(payload.screenshot, payload.prompt || '');
    } else if (action === 'plan') {
      result = await AIService.generateProjectPlan(payload.prompt, payload.techSelection || {});
    } else if (action === 'generate') {
      result = await AIService.generateCompleteProject(payload.prompt, payload.techSelection || {});
    } else if (action === 'enrich') {
      result = enrichWithFullScaffold(payload.project);
    } else if (action === 'quality') {
      result = CodeQualityService.auditProject(payload.files || []);
    } else if (action === 'debugger') {
      result = CodeQualityService.runAIDebugger(payload.files || []);
    } else if (action === 'modify') {
      const inMemProject = { ...(payload.project || {}) };
      ProjectRepository.findById = async () => inMemProject;
      ProjectRepository.update = async (_id, patch) => Object.assign(inMemProject, patch);
      result = await ModificationService.modifyProject(inMemProject.projectId || 'temp', payload.instruction || '');
    } else {
      throw new Error(`Unknown CLI action: ${action}`);
    }

    process.stdout.write('\n__CODEMIND_JSON__' + JSON.stringify({ ok: true, result }), () => process.exit(0));
  } catch (err) {
    process.stdout.write('\n__CODEMIND_JSON__' + JSON.stringify({ ok: false, error: err.message || String(err) }), () => process.exit(1));
  }
}

main();
