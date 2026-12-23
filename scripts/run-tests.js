#!/usr/bin/env node
'use strict';
// 全テストを node のみで実行（CI 用、依存なし）
const { execSync } = require('child_process');
const path = require('path');
try {
  execSync('node ' + JSON.stringify(path.resolve(__dirname, '..', 'tests', 'brand_detect.test.js')), { stdio: 'inherit' });
  execSync('node ' + JSON.stringify(path.resolve(__dirname, '..', 'tests', 'recore_suppress.test.js')), { stdio: 'inherit' });
  execSync('node ' + JSON.stringify(path.resolve(__dirname, '..', 'tests', 'shiwake_rules_v085.test.js')), { stdio: 'inherit' });
  execSync('node ' + JSON.stringify(path.resolve(__dirname, '..', 'tests', 'shiwake_4fix_20261221.test.js')), { stdio: 'inherit' });
  execSync('node ' + JSON.stringify(path.resolve(__dirname, '..', 'tests', 'recore_camera_20261222.test.js')), { stdio: 'inherit' });
  execSync('node ' + JSON.stringify(path.resolve(__dirname, '..', 'tests', 'shiwake_depacos_1yen_20261222.test.js')), { stdio: 'inherit' });
  execSync('node ' + JSON.stringify(path.resolve(__dirname, '..', 'tests', 'shiwake_satei_align_20261223.test.js')), { stdio: 'inherit' });
  execSync('node ' + JSON.stringify(path.resolve(__dirname, '..', 'tests', 'shiwake_depacos_oroshi_20261223.test.js')), { stdio: 'inherit' });
  execSync('node ' + JSON.stringify(path.resolve(__dirname, '..', 'tests', 'shiwake_depacos_perfume_itcode_20261223.test.js')), { stdio: 'inherit' });
} catch (e) { process.exit(1); }
