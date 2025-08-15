require('dotenv').config();

const common = {
  username: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
  database: process.env.POSTGRES_DB || 'app',
  host: process.env.POSTGRES_HOST || 'db',
  port: Number(process.env.POSTGRES_PORT || 5432),
  dialect: 'postgres',
  logging: false,
  dialectOptions: {
    // habilita timezone com timestamptz se quiser:
    // useUTC: false
  },
  define: {
    underscored: false,
    freezeTableName: true,
    timestamps: false,
  },
};

module.exports = {
  development: common,
  test: { ...common, database: process.env.POSTGRES_DB_TEST || 'app_test' },
  production: common,
};
