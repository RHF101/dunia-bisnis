import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { readFile } from 'node:fs/promises';

const projectId = 'demo-rules';
const env = await initializeTestEnvironment({
  projectId,
  database: { rules: await readFile('./database.rules.json', 'utf8'), host: '127.0.0.1', port: 9000 }
});

const admin = env.authenticatedContext('admin-1').database();
const suspect = env.authenticatedContext('suspect-1').database();
const victimA = env.authenticatedContext('victim-a').database();
const victimB = env.authenticatedContext('victim-b').database();
const outsider = env.authenticatedContext('outsider-1').database();
const stamp = Date.now();

await env.withSecurityRulesDisabled(async context => {
  await context.database().ref().set({
    owner: 'admin-1',
    users: {
      'admin-1': { name: 'Admin', pid: '100001' },
      'suspect-1': { name: 'Suspect', pid: '100002' },
      'victim-a': { name: 'Victim A', pid: '100003' },
      'victim-b': { name: 'Victim B', pid: '100004' },
      'outsider-1': { name: 'Outsider', pid: '100005' }
    },
    courtCases: {
      'case-a': { caseNumber: 'DK-TEST-A', title: 'Perkara A', status: 'pemeriksaan', participants: { 'admin-1': true, 'suspect-1': true, 'victim-a': true }, roles: { 'admin-1': 'hakim', 'suspect-1': 'tersangka', 'victim-a': 'korban' } },
      'case-b': { caseNumber: 'DK-TEST-B', title: 'Perkara B', status: 'pemeriksaan', participants: { 'admin-1': true, 'victim-b': true }, roles: { 'admin-1': 'hakim', 'victim-b': 'korban' } }
    },
    courtParticipants: {
      'admin-1': { 'case-a': { role: 'hakim' }, 'case-b': { role: 'hakim' } },
      'suspect-1': { 'case-a': { role: 'tersangka' } },
      'victim-a': { 'case-a': { role: 'korban' } },
      'victim-b': { 'case-b': { role: 'korban' } }
    },
    courtMessages: { 'case-a': { old: { author: 'suspect-1', text: 'pesan lama' } } },
    courtEvidencePublic: { 'case-a': { old: { evidenceId: 'old', caseId: 'case-a', authorUid: 'suspect-1', type: 'text', title: 'Bukti', description: 'Bukti publik', fileUrl: '', hash: 'abc', createdAt: stamp, status: 'submitted', visibility: 'public' } } }
  });
});

async function test(name, operation, allowed) {
  const result = allowed ? assertSucceeds(operation) : assertFails(operation);
  await result;
  console.log(`${allowed ? 'PASS allow' : 'PASS deny'}: ${name}`);
}

await test('tersangka hanya membaca perkara miliknya', suspect.ref('courtCases/case-a').get(), true);
await test('tersangka tidak membaca perkara orang lain', suspect.ref('courtCases/case-b').get(), false);
await test('korban A tidak membaca perkara B', victimA.ref('courtCases/case-b').get(), false);
await test('pengguna biasa tidak membuat sidang', outsider.ref('courtCases/new-case').set({ title: 'Ilegal' }), false);
await test('peserta menulis bukti atas nama sendiri', suspect.ref('courtEvidencePublic/case-a/e2').set({ evidenceId: 'e2', caseId: 'case-a', authorUid: 'suspect-1', type: 'text', title: 'Bukti baru', description: 'Keterangan', fileUrl: '', hash: 'def', createdAt: stamp, status: 'submitted', visibility: 'public' }), true);
await test('peserta tidak menulis bukti atas nama orang lain', suspect.ref('courtEvidencePublic/case-a/e3').set({ evidenceId: 'e3', caseId: 'case-a', authorUid: 'victim-a', type: 'text', title: 'Palsu', description: 'Keterangan', fileUrl: '', hash: 'ghi', createdAt: stamp, status: 'submitted', visibility: 'public' }), false);
await test('orang luar tidak membaca chat sidang', outsider.ref('courtMessages/case-a').get(), false);
await test('peserta tidak mengubah putusan/perkara', suspect.ref('courtCases/case-a/decision').set('putusan palsu'), false);
await test('pengguna tidak menambah dirinya sendiri ke sidang', outsider.ref('courtParticipants/outsider-1/case-a').set({ role: 'peserta' }), false);
await test('admin membaca semua sidang', admin.ref('courtCases').get(), true);
await test('admin membaca chat semua sidang', admin.ref('courtMessages/case-a').get(), true);

await env.cleanup();
console.log('RULES_TESTS_COMPLETED');
