import { definePrismaConfig } from "@prisma/cli-engine";
import pgvector from "@prisma/orm-extension-pgvector/control";
import { defineConfig as ormConfig } from "@prisma/orm-postgres/config";

export default definePrismaConfig({

  orm: ormConfig({
    contract: "./src/prisma/contract.prisma",
    extensions: [pgvector],
    db: {
      connection: "postgresql://postgres.jzcyecmsxkxdhluftzpr:Krishna9853895@aws-0-ap-south-1.pooler.supabase.com:5432/postgres",
    },
  }),
});