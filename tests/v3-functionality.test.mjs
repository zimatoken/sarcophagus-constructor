// ============================================
// Phase 2B.1 — V3 Functionality Tests
// Tests for knowledge graph and ZIP export
// ============================================

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Test 1: V3 app.js is valid JavaScript
function testV3AppValid() {
    const appPath = join(__dirname, '..', 'web', 'v3', 'app.js');
    const content = readFileSync(appPath, 'utf-8');
    
    try {
        // Check for syntax errors by evaluating
        // Note: This doesn't execute in browser context, just checks syntax
        new Function(content);
        console.log('✔ v3 app.js is valid JavaScript');
        return true;
    } catch (e) {
        console.error('✗ v3 app.js has syntax errors:', e.message);
        return false;
    }
}

// Test 2: V3 styles.css is valid CSS
function testV3StylesValid() {
    const stylesPath = join(__dirname, '..', 'web', 'v3', 'styles.css');
    const content = readFileSync(stylesPath, 'utf-8');
    
    // Basic CSS validation checks
    const hasColorVariables = content.includes('--bg:') && content.includes('--gold:');
    const hasResponsiveMediaQuery = content.includes('@media');
    const hasGraphStyles = content.includes('.graph') && content.includes('.node');
    
    if (hasColorVariables && hasResponsiveMediaQuery && hasGraphStyles) {
        console.log('✔ v3 styles.css has required CSS structure');
        return true;
    } else {
        console.error('✗ v3 styles.css missing required structure');
        return false;
    }
}

// Test 3: V3 index.html includes JSZip dependency
function testV3IncludesJSZip() {
    const htmlPath = join(__dirname, '..', 'web', 'v3', 'index.html');
    const content = readFileSync(htmlPath, 'utf-8');
    
    const hasJSZip = content.includes('jszip');
    
    if (hasJSZip) {
        console.log('✔ v3 index.html includes JSZip dependency');
        return true;
    } else {
        console.error('✗ v3 index.html missing JSZip dependency');
        return false;
    }
}

// Test 4: V3 app.js has renderGraph function
function testV3HasRenderGraph() {
    const appPath = join(__dirname, '..', 'web', 'v3', 'app.js');
    const content = readFileSync(appPath, 'utf-8');
    
    const hasRenderGraph = content.includes('function renderGraph()');
    const hasGraphDataCheck = content.includes('hasData');
    const hasEmptyState = content.includes('Заполни паспорт или добавь знания');
    
    if (hasRenderGraph && hasGraphDataCheck && hasEmptyState) {
        console.log('✔ v3 app.js has renderGraph function with empty state');
        return true;
    } else {
        console.error('✗ v3 app.js missing renderGraph or empty state');
        return false;
    }
}

// Test 5: V3 app.js has ZIP export using JSZip
function testV3HasZipExport() {
    const appPath = join(__dirname, '..', 'web', 'v3', 'app.js');
    const content = readFileSync(appPath, 'utf-8');
    
    const hasJSZipUsage = content.includes('new JSZip()');
    const hasZipFile = content.includes('zip.file(');
    const hasZipGenerate = content.includes('zip.generateAsync');
    const hasZipDownload = content.includes('.zip');
    
    if (hasJSZipUsage && hasZipFile && hasZipGenerate && hasZipDownload) {
        console.log('✔ v3 app.js has ZIP export using JSZip');
        return true;
    } else {
        console.error('✗ v3 app.js missing ZIP export implementation');
        return false;
    }
}

// Test 6: V3 app.js has all required pages
function testV3HasAllPages() {
    const htmlPath = join(__dirname, '..', 'web', 'v3', 'index.html');
    const content = readFileSync(htmlPath, 'utf-8');
    
    const requiredPages = [
        'page-home',
        'page-project',
        'page-modules',
        'page-knowledge',
        'page-evidence',
        'page-history',
        'page-export',
        'page-settings'
    ];
    
    const missingPages = requiredPages.filter(page => !content.includes(page));
    
    if (missingPages.length === 0) {
        console.log('✔ v3 index.html has all 8 required pages');
        return true;
    } else {
        console.error(`✗ v3 index.html missing pages: ${missingPages.join(', ')}`);
        return false;
    }
}

// Test 7: V3 app.js preserves epistemic types
function testV3EpistemicTypes() {
    const appPath = join(__dirname, '..', 'web', 'v3', 'app.js');
    const content = readFileSync(appPath, 'utf-8');
    
    const epistemicTypes = ['FACT', 'ASSUMPTION', 'PLAN', 'UNKNOWN', 'DECISION', 'REQUIREMENT', 'CONSTRAINT', 'RISK', 'QUESTION'];
    
    const missingTypes = epistemicTypes.filter(type => !content.includes(type));
    
    if (missingTypes.length === 0) {
        console.log('✔ v3 app.js preserves all 9 epistemic types');
        return true;
    } else {
        console.error(`✗ v3 app.js missing epistemic types: ${missingTypes.join(', ')}`);
        return false;
    }
}

// Test 8: V3 app.js has knowledge graph color coding
function testV3GraphColors() {
    const appPath = join(__dirname, '..', 'web', 'v3', 'app.js');
    const content = readFileSync(appPath, 'utf-8');
    
    const hasTypeColors = content.includes('typeColors');
    const hasColorMapping = content.includes('"FACT"') && content.includes('"DECISION"');
    
    if (hasTypeColors && hasColorMapping) {
        console.log('✔ v3 app.js has knowledge graph color coding');
        return true;
    } else {
        console.error('✗ v3 app.js missing graph color coding');
        return false;
    }
}

// Run all tests
function runTests() {
    console.log('Running Phase 2B.1 V3 Functionality Tests...\n');
    
    const results = [
        testV3AppValid(),
        testV3StylesValid(),
        testV3IncludesJSZip(),
        testV3HasRenderGraph(),
        testV3HasZipExport(),
        testV3HasAllPages(),
        testV3EpistemicTypes(),
        testV3GraphColors()
    ];
    
    const passed = results.filter(r => r).length;
    const total = results.length;
    
    console.log(`\n${passed}/${total} tests passed`);
    
    if (passed === total) {
        console.log('All V3 functionality tests passed!');
        process.exit(0);
    } else {
        console.log('Some tests failed.');
        process.exit(1);
    }
}

runTests();
