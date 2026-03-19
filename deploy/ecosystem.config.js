module.exports = {
  apps: [
    {
      name: 'bate-pontos-api',
      script: 'npm',
      args: 'run start',
      cwd: '/var/www/jumper_bate_pontos/backend',
      instances: 'max', // Utilizar todos os núcleos disponíveis
      exec_mode: 'cluster',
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
