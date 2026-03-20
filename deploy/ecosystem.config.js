module.exports = {
  apps: [
    {
      name: 'bate-pontos-api',
      script: 'npm',
      args: 'start',
      cwd: '/var/www/jumper_bate_pontos/backend',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      log_date_format: 'YYYY-MM-DD HH:mm Z',
      error_file: '/var/log/pm2/bate-pontos-error.log',
      out_file: '/var/log/pm2/bate-pontos-out.log',
      merge_logs: true,
      time: true,
    },
  ],
};

