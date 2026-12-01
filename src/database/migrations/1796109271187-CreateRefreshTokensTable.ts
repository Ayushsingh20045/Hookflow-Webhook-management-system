import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRefreshTokensTable1796109271187 implements MigrationInterface {
    name = 'CreateRefreshTokensTable1796109271187'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`refresh_token\` (\`id\` int NOT NULL AUTO_INCREMENT, \`user_id\` int NOT NULL, \`token_hash\` varchar(64) NOT NULL, \`token_family_id\` char(36) NOT NULL, \`replaced_by_token_id\` int NULL, \`revoked_at\` datetime NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), INDEX \`IDX_c25cf8809f75ed8226a72ca505\` (\`token_family_id\`), INDEX \`IDX_6bbe63d2fe75e7f0ba1710351d\` (\`user_id\`), UNIQUE INDEX \`IDX_f0812282fad2e352cdaf83ef0a\` (\`token_hash\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`refresh_token\` ADD CONSTRAINT \`FK_6bbe63d2fe75e7f0ba1710351d4\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`refresh_token\` DROP FOREIGN KEY \`FK_6bbe63d2fe75e7f0ba1710351d4\``);
        await queryRunner.query(`DROP INDEX \`IDX_f0812282fad2e352cdaf83ef0a\` ON \`refresh_token\``);
        await queryRunner.query(`DROP INDEX \`IDX_6bbe63d2fe75e7f0ba1710351d\` ON \`refresh_token\``);
        await queryRunner.query(`DROP INDEX \`IDX_c25cf8809f75ed8226a72ca505\` ON \`refresh_token\``);
        await queryRunner.query(`DROP TABLE \`refresh_token\``);
    }

}
