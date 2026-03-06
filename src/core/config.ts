import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import dotenv from "dotenv";

dotenv.config();

export interface Config {
  telegram: {
    bot_token: string;
  };
  minimax: {
    api_key: string;
    model: string;
    base_url: string;
  };
  database: {
    path: string;
  };
  gateway: {
    host: string;
    port: number;
  };
  agent: {
    system_prompt: string;
    max_history: number;
  };
}

let config: Config | null = null;

export function loadConfig(configPath?: string): Config {
  if (config) return config;

  const defaultPath = path.join(process.cwd(), "config", "default.yaml");
  const filePath = configPath || defaultPath;

  if (!fs.existsSync(filePath)) {
    throw new Error(`Config file not found: ${filePath}`);
  }

  const fileContents = fs.readFileSync(filePath, "utf8");
  const rawConfig = yaml.load(fileContents) as Record<string, any>;

  const resolvedConfig: any = {};
  for (const [key, value] of Object.entries(rawConfig)) {
    if (typeof value === "string") {
      resolvedConfig[key] = resolveEnvVars(value);
    } else if (typeof value === "object" && value !== null) {
      resolvedConfig[key] = resolveEnvVarsInObject(value);
    } else {
      resolvedConfig[key] = value;
    }
  }

  config = resolvedConfig as Config;
  return config;
}

function resolveEnvVars(str: string): string {
  return str.replace(/\$\{(\w+)\}/g, (_, varName) => {
    const value = process.env[varName];
    if (!value) {
      throw new Error(`Environment variable ${varName} is not set`);
    }
    return value;
  });
}

function resolveEnvVarsInObject(obj: any): any {
  const result: any = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === "string") {
      result[key] = resolveEnvVars(value);
    } else if (typeof value === "object" && value !== null) {
      result[key] = resolveEnvVarsInObject(value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

export function getConfig(): Config {
  if (!config) {
    return loadConfig();
  }
  return config;
}
