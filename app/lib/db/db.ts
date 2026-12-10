// lib/db.ts
import { isIP } from 'net';
import { DataSource } from 'typeorm';

// Global variable to hold the initialized DataSource
let dataSource: DataSource | null = null;

function buildMssqlDriverOptions() {
  const encrypt = process.env.DB_ENCRYPT === 'true';
  const trustServerCertificate = process.env.DB_TRUST_SERVER_CERTIFICATE === 'true';
  const host = process.env.DB_SERVER ?? '';

  const options: {
    encrypt: boolean;
    trustServerCertificate: boolean;
    enableArithAbort: boolean;
    serverName?: string;
  } = {
    encrypt,
    trustServerCertificate,
    enableArithAbort: true,
  };

  // Tedious uses the host as TLS SNI; Node rejects IP addresses for servername.
  if (encrypt && host && isIP(host)) {
    const tlsServerName = process.env.DB_TLS_SERVER_NAME?.trim();
    if (tlsServerName) {
      options.serverName = tlsServerName;
    } else if (trustServerCertificate) {
      options.serverName = 'localhost';
    } else {
      throw new Error(
        'DB_SERVER is an IP address with DB_ENCRYPT=true. Set DB_TLS_SERVER_NAME to the SQL Server hostname from the certificate, or set DB_TRUST_SERVER_CERTIFICATE=true for internal dev.',
      );
    }
  }

  return options;
}

// Initialize DataSource once and reuse it
async function initializeDataSource() {
  if (dataSource?.isInitialized) {
    return dataSource;
  }

  if (dataSource) {
    try {
      await dataSource.destroy();
    } catch (error) {
      console.error('Error destroying existing connection:', error);
    }
    dataSource = null;
  }

  dataSource = new DataSource({
    type: 'mssql',
    host: process.env.DB_SERVER,
    port: parseInt(process.env.DB_PORT || '1433', 10),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    options: buildMssqlDriverOptions(),
    extra: {
      options: buildMssqlDriverOptions(),
      requestTimeout: 300000,
    },
    synchronize: false,
    logging: process.env.NODE_ENV === 'development',
    logger: 'advanced-console',
    // Enable connection pooling for MSSQL
    pool: {
      max: 10, // Maximum number of connections in the pool
      min: 0,  // Minimum number of connections in the pool
      idleTimeoutMillis: 30000, // Close idle connections after 30 seconds
      acquireTimeoutMillis: 30000, // Add timeout for acquiring connections
    },
  });

  try {
    if (!dataSource.isInitialized) {
      await dataSource.initialize();
      console.log('Data Source has been initialized!');
    }
    return dataSource;
  } catch (error) {
    console.error('Error during Data Source initialization:', error);
    dataSource = null;
    throw error;
  }
}

// Export a function to get the initialized DataSource
export async function getDataSource() {
  return initializeDataSource();
}

interface ProcedureParam {
  name: string;
  value: any;
  type?: string; // Optional: specify SQL Server type (e.g., 'INT', 'NVARCHAR')
}

export async function callStoredProcedure(procedureName: string, params: ProcedureParam[] = []) {
  try {
    const dataSource = await getDataSource();
    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();

    // Build parameter placeholders with direct values
    const paramPlaceholders = params.map((p) => {
      const value = typeof p.value === 'string' ? `'${p.value}'` : p.value;
      return `@${p.name}=${value}`;
    }).join(', ');

    // Construct the EXEC query with [dbo] schema and direct parameter values
    const query = paramPlaceholders
      ? `exec [dbo].[${procedureName}] ${paramPlaceholders}`
      : `exec [dbo].[${procedureName}]`;

    // Execute the stored procedure
    const rs = await queryRunner.query(query);

    const result = JSON.parse(rs[0].JsbData);
    await queryRunner.release();
    return result;
  } catch (err) {
    console.error('Database Error:', err);
    throw err;
  }
}

export async function callStoredProcedureWithJson(procedureName: string, data: any, active: string, userId: number = 0) {
  try {
    const dataSource = await getDataSource();
    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();

    // Build parameter placeholders with direct values
    const json = JSON.stringify(data);
    // Construct the EXEC query with [dbo] schema and direct parameter values
    const query = `
      declare @jsParam varbinary(max) = compress(convert(varbinary(max), @0))
      exec [dbo].[${procedureName}] @Active = @1, @jsParam = @jsParam, @iscompress=0, @UserID = @2
    `;

    // Execute the stored procedure
    const rs = await queryRunner.query(query, [json, active, userId]);

    const result = JSON.parse(rs[0].JsbData);
    await queryRunner.release();
    return result;
  } catch (err) {
    console.error('Database Error:', err);
    throw err;
  }
}