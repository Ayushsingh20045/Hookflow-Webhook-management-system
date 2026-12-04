import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateOrganizationsTables1796367444665 implements MigrationInterface {
    name = 'CreateOrganizationsTables1796367444665'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`organization_members\` (\`id\` int NOT NULL AUTO_INCREMENT, \`organization_id\` int NOT NULL, \`user_id\` int NOT NULL, \`role\` enum ('OWNER', 'ADMIN', 'MEMBER') NOT NULL DEFAULT 'MEMBER', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_f4812f00736e35131a65d6032d\` (\`organization_id\`, \`user_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`organizations\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(100) NOT NULL, \`slug\` varchar(100) NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_963693341bd612aa01ddf3a4b6\` (\`slug\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`organization_members\` ADD CONSTRAINT \`FK_7062a4fbd9bab22ffd918e5d3d9\` FOREIGN KEY (\`organization_id\`) REFERENCES \`organizations\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`organization_members\` ADD CONSTRAINT \`FK_89bde91f78d36ca41e9515d91c6\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`organization_members\` DROP FOREIGN KEY \`FK_89bde91f78d36ca41e9515d91c6\``);
        await queryRunner.query(`ALTER TABLE \`organization_members\` DROP FOREIGN KEY \`FK_7062a4fbd9bab22ffd918e5d3d9\``);
        await queryRunner.query(`DROP INDEX \`IDX_963693341bd612aa01ddf3a4b6\` ON \`organizations\``);
        await queryRunner.query(`DROP TABLE \`organizations\``);
        await queryRunner.query(`DROP INDEX \`IDX_f4812f00736e35131a65d6032d\` ON \`organization_members\``);
        await queryRunner.query(`DROP TABLE \`organization_members\``);
    }

}
