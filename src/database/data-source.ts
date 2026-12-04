import 'dotenv/config';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { RefreshToken } from '../refresh-tokens/entities/refresh-token.entity.js';
import { Organization } from '../organizations/entities/organization.entity.js';
import { OrganizationMember } from '../organizations/entities/organization-member.entity.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [User, RefreshToken, Organization, OrganizationMember],
  migrations: [join(__dirname, 'migrations/*{.ts,.js}')],
  synchronize: false,
  logging: true,
});
