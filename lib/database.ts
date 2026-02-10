import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';

// Database configuration interface
export interface AIConfig {
  id?: number;
  provider: 'openai' | 'ollama' | 'custom';
  openai_api_key?: string;
  openai_model?: string;
  ollama_base_url?: string;
  ollama_model?: string;
  custom_api_key?: string;
  custom_base_url?: string;
  custom_model?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

class DatabaseManager {
  private db: sqlite3.Database | null = null;
  private dbPath: string;

  constructor() {
    this.dbPath = path.join(process.cwd(), "db", 'config.db');
  }

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          reject(err);
          return;
        }
        this.createTables().then(resolve).catch(reject);
      });
    });
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS ai_configs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        provider TEXT NOT NULL CHECK (provider IN ('openai', 'ollama', 'custom')),
        openai_api_key TEXT,
        openai_model TEXT DEFAULT 'gpt-3.5-turbo',
        ollama_base_url TEXT DEFAULT 'http://localhost:11434/v1',
        ollama_model TEXT DEFAULT 'llama2',
        custom_api_key TEXT,
        custom_base_url TEXT,
        custom_model TEXT,
        is_active BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    return new Promise((resolve, reject) => {
      this.db!.run(createTableSQL, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async getActiveConfig(): Promise<AIConfig | null> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db!.get(
        'SELECT * FROM ai_configs WHERE is_active = 1 LIMIT 1',
        (err, row: AIConfig) => {
          if (err) reject(err);
          else resolve(row || null);
        }
      );
    });
  }

  async getAllConfigs(): Promise<AIConfig[]> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db!.all(
        'SELECT * FROM ai_configs ORDER BY created_at DESC',
        (err, rows: AIConfig[]) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }

  async saveConfig(config: Omit<AIConfig, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    if (!this.db) await this.initialize();

    // If this config is being set as active, deactivate all others first
    if (config.is_active) {
      await this.deactivateAllConfigs();
    }

    const insertSQL = `
      INSERT INTO ai_configs (
        provider, openai_api_key, openai_model, ollama_base_url, ollama_model,
        custom_api_key, custom_base_url, custom_model, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    return new Promise((resolve, reject) => {
      this.db!.run(
        insertSQL,
        [
          config.provider,
          config.openai_api_key || null,
          config.openai_model || 'gpt-3.5-turbo',
          config.ollama_base_url || 'http://localhost:11434/v1',
          config.ollama_model || 'llama2',
          config.custom_api_key || null,
          config.custom_base_url || null,
          config.custom_model || null,
          config.is_active ? 1 : 0
        ],
        function (err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  }

  async updateConfig(id: number, config: Partial<AIConfig>): Promise<void> {
    if (!this.db) await this.initialize();

    // If this config is being set as active, deactivate all others first
    if (config.is_active) {
      await this.deactivateAllConfigs();
    }

    const updateSQL = `
      UPDATE ai_configs SET
        provider = COALESCE(?, provider),
        openai_api_key = COALESCE(?, openai_api_key),
        openai_model = COALESCE(?, openai_model),
        ollama_base_url = COALESCE(?, ollama_base_url),
        ollama_model = COALESCE(?, ollama_model),
        custom_api_key = COALESCE(?, custom_api_key),
        custom_base_url = COALESCE(?, custom_base_url),
        custom_model = COALESCE(?, custom_model),
        is_active = COALESCE(?, is_active),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    return new Promise((resolve, reject) => {
      this.db!.run(
        updateSQL,
        [
          config.provider || null,
          config.openai_api_key || null,
          config.openai_model || null,
          config.ollama_base_url || null,
          config.ollama_model || null,
          config.custom_api_key || null,
          config.custom_base_url || null,
          config.custom_model || null,
          config.is_active !== undefined ? (config.is_active ? 1 : 0) : null,
          id
        ],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }

  async deleteConfig(id: number): Promise<void> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db!.run('DELETE FROM ai_configs WHERE id = ?', [id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async setActiveConfig(id: number): Promise<void> {
    if (!this.db) await this.initialize();

    // First deactivate all configs
    await this.deactivateAllConfigs();

    // Then activate the specified config
    return new Promise((resolve, reject) => {
      this.db!.run(
        'UPDATE ai_configs SET is_active = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [id],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }

  private async deactivateAllConfigs(): Promise<void> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db!.run('UPDATE ai_configs SET is_active = 0', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async close(): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      this.db!.close((err) => {
        if (err) reject(err);
        else {
          this.db = null;
          resolve();
        }
      });
    });
  }
}

// Singleton instance
const dbManager = new DatabaseManager();

export default dbManager;