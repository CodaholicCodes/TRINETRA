import 'temporal-polyfill/full/global';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import pgvector from '@prisma/orm-extension-pgvector/runtime';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.ts';
import contractJson from './contract.json' with { type: 'json' };

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

const contract = contractFromJson<Contract>(contractJson);

export const db = postgres<Contract>({
  contract,
  extensions: [pgvector],
  url: process.env['DATABASE_URL']!,
});
