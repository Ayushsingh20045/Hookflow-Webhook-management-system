import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRefreshTokensTable1796110456038 implements MigrationInterface {
    name = 'CreateRefreshTokensTable1796110456038'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` DROP FOREIGN KEY \`FK_6bbe63d2fe75e7f0ba1710351d4\``);
        await queryRunner.query(`DROP INDEX \`IDX_6bbe63d2fe75e7f0ba1710351d\` ON \`refresh_tokens\``);
        await queryRunner.query(`DROP INDEX \`IDX_c25cf8809f75ed8226a72ca505\` ON \`refresh_tokens\``);
        await queryRunner.query(`DROP INDEX \`IDX_f0812282fad2e352cdaf83ef0a\` ON \`refresh_tokens\``);
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` ADD \`expires_at\` datetime NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` ADD UNIQUE INDEX \`IDX_a7838d2ba25be1342091b6695f\` (\`token_hash\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_9943a6bab10f13755a4cdfc7be\` ON \`refresh_tokens\` (\`token_family_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_3ddc983c5f7bcf132fd8732c3f\` ON \`refresh_tokens\` (\`user_id\`)`);
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` ADD CONSTRAINT \`FK_3ddc983c5f7bcf132fd8732c3f4\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` DROP FOREIGN KEY \`FK_3ddc983c5f7bcf132fd8732c3f4\``);
        await queryRunner.query(`DROP INDEX \`IDX_3ddc983c5f7bcf132fd8732c3f\` ON \`refresh_tokens\``);
        await queryRunner.query(`DROP INDEX \`IDX_9943a6bab10f13755a4cdfc7be\` ON \`refresh_tokens\``);
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` DROP INDEX \`IDX_a7838d2ba25be1342091b6695f\``);
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` DROP COLUMN \`expires_at\``);
        await queryRunner.query(`CREATE UNIQUE INDEX \`IDX_f0812282fad2e352cdaf83ef0a\` ON \`refresh_tokens\` (\`token_hash\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_c25cf8809f75ed8226a72ca505\` ON \`refresh_tokens\` (\`token_family_id\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_6bbe63d2fe75e7f0ba1710351d\` ON \`refresh_tokens\` (\`user_id\`)`);
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` ADD CONSTRAINT \`FK_6bbe63d2fe75e7f0ba1710351d4\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
