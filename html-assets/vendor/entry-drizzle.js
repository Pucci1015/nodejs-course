// html-assets/vendor/drizzle.js の入り口: drizzle-orm と pg-core と、データベースにつながない drizzle.mock()
import * as orm from 'drizzle-orm';
import * as pgCore from 'drizzle-orm/pg-core';
import { drizzle } from 'drizzle-orm/node-postgres';
globalThis.Drizzle = { ...orm, pgCore, drizzle };
