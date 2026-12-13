/*!
 * 깃허브 첫걸음 Lv.1 — 시험 모으기
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 *   npm test
 */
import { report } from './harness.mjs';
import worldTests from './world.test.mjs';
import dataTests from './data.test.mjs';
import playTests from './play.test.mjs';

worldTests();
dataTests();
await playTests();

process.exit(report() ? 0 : 1);
