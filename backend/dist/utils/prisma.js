"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const rawUrl = process.env.DATABASE_URL || '';
const cleanUrl = rawUrl.startsWith('"') && rawUrl.endsWith('"')
    ? rawUrl.slice(1, -1)
    : rawUrl;
console.log(`>>> DATABASE_URL LENGTH: ${cleanUrl.length}`);
console.log(`>>> DATABASE_URL START: ${cleanUrl.substring(0, 15)}...`);
const prisma = new client_1.PrismaClient({
    datasources: {
        db: {
            url: cleanUrl,
        },
    },
    log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
});
exports.default = prisma;
