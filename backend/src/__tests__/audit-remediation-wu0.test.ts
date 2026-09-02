import fs from 'fs';
import path from 'path';

describe('audit-remediation-2026 WU-0 repository cleanup', () => {
  const repoRoot = path.resolve(__dirname, '../../..');
  const helperScripts = ['create_render_service.cjs', 'create_render_service.js'];

  it('removes committed Render helper scripts from the repository root', () => {
    const presentScripts = helperScripts.filter((relativePath) =>
      fs.existsSync(path.join(repoRoot, relativePath))
    );

    expect(presentScripts).toEqual([]);
  });

  it('removes active README references to the deleted helper scripts', () => {
    const readmePath = path.join(repoRoot, 'README.md');
    const readmeContent = fs.readFileSync(readmePath, 'utf8');

    for (const relativePath of helperScripts) {
      expect(readmeContent).not.toContain(relativePath);
    }
  });
});
