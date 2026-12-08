'use strict';

// Adds the nullable column report.main_organization_id (Report.mainOrganizationId) with an index and a
// foreign key to organization. Deleting the organization leaves the report without a main organization.
//
// Safe to run on every kind of database: skipped if the column is already there (rule 6.6 in
// docs/migrations.md). Backward compatible with the previous version of the application: it only adds
// a nullable column (rule 9).
//
// The SQL matches what sync() generates from the models (check with scripts/schema-diff.sh).

const { QueryTypes } = require('sequelize');

const columnExists = async (queryInterface, table, column) => {
  const columns = await queryInterface.describeTable(table);
  return Object.prototype.hasOwnProperty.call(columns, column);
};

module.exports = {
  async up(queryInterface) {
    if (await columnExists(queryInterface, 'report', 'main_organization_id')) {
      console.log('report.main_organization_id: column already present, skipping');
      return;
    }
    // one statement, so the column, its index and its foreign key are added together
    await queryInterface.sequelize.query(
      'ALTER TABLE `report` ' +
      'ADD COLUMN `main_organization_id` bigint(20) DEFAULT NULL AFTER `report_status_id`, ' +
      'ADD KEY `main_organization_id` (`main_organization_id`), ' +
      'ADD FOREIGN KEY (`main_organization_id`) REFERENCES `organization` (`id`) ' +
      'ON DELETE SET NULL ON UPDATE CASCADE'
    );
  },

  // The main organization of existing reports is lost with the column.
  async down(queryInterface) {
    const sequelize = queryInterface.sequelize;

    if (!(await columnExists(queryInterface, 'report', 'main_organization_id'))) {
      return;
    }
    // the foreign key has a generated name, so look it up
    const constraints = await sequelize.query(
      'SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE ' +
      'WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = \'report\' ' +
      'AND COLUMN_NAME = \'main_organization_id\' AND REFERENCED_TABLE_NAME = \'organization\'',
      { type: QueryTypes.SELECT }
    );
    for (const { CONSTRAINT_NAME: name } of constraints) {
      await sequelize.query(`ALTER TABLE \`report\` DROP FOREIGN KEY \`${name}\``);
    }
    await sequelize.query('ALTER TABLE `report` DROP KEY `main_organization_id`, DROP COLUMN `main_organization_id`');
  },
};
