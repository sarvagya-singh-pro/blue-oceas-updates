#!/usr/bin/env node

/**
 * Simple Component Analysis Tool for Blue Ocean Design Audit
 * Scans existing frontend components and identifies UI primitives
 */

const fs = require('fs');
const path = require('path');

class SimpleComponentAnalyzer {
  constructor(rootDir) {
    this.rootDir = rootDir;
    this.components = [];
    this.uiPatterns = new Map();
  }

  async analyze() {
    console.log('🔍 Starting simple component analysis...');
    console.log(`📁 Root directory: ${this.rootDir}`);

    // Scan app directory
    await this.scanDirectory(path.join(this.rootDir, 'app'));
    
    // Scan components directory
    await this.scanDirectory(path.join(this.rootDir, 'components'));

    this.identifyPatterns();
    this.generateReport();
  }

  async scanDirectory(dirPath) {
    if (!fs.existsSync(dirPath)) {
      console.log(`⚠️  Directory not found: ${dirPath}`);
      return;
    }

    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      
      if (entry.isDirectory()) {
        await this.scanDirectory(fullPath);
      } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.jsx'))) {
        await this.analyzeFile(fullPath);
      }
    }
  }

  async analyzeFile(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const fileName = path.basename(filePath, path.extname(filePath));
      
      // Look for button-like patterns
      const buttonPatterns = [
        /class.*btn-/i,
        /className=.*btn-/i,
        /<button/i,
        /Button.*component/i
      ];
      
      const hasButtonPattern = buttonPatterns.some(pattern => pattern.test(content));
      
      // Look for input-like patterns
      const inputPatterns = [
        /<input/i,
        /<select/i,
        /<textarea/i,
        /<checkbox/i,
        /Input.*component/i,
        /Select.*component/i
      ];
      
      const hasInputPattern = inputPatterns.some(pattern => pattern.test(content));
      
      // Look for card-like patterns
      const cardPatterns = [
        /className=.*card/i,
        /class.*card/i,
        /Card.*component/i
      ];
      
      const hasCardPattern = cardPatterns.some(pattern => pattern.test(content));
      
      // Look for modal-like patterns
      const modalPatterns = [
        /<dialog/i,
        /<Modal/i,
        /Modal.*component/i,
        /Dialog.*component/i
      ];
      
      const hasModalPattern = modalPatterns.some(pattern => pattern.test(content));
      
      // Extract design token usage
      const usesDesignTokens = this.usesDesignTokens(content);
      const usesTailwind = this.usesTailwind(content);
      
      // Create component record
      const component = {
        name: fileName,
        filePath,
        hasButtonPattern,
        hasInputPattern,
        hasCardPattern,
        hasModalPattern,
        usesDesignTokens,
        usesTailwind,
        size: this.estimateSize(content)
      };
      
      this.components.push(component);
      
    } catch (error) {
      console.error(`❌ Error analyzing ${filePath}:`, error.message);
    }
  }

  usesDesignTokens(content) {
    const designTokenPatterns = [
      /--ink-\d+/,
      /--paper/,
      /--cornflower-blue/,
      /--ocean-teal/,
      /--coral/,
      /--amber/,
      /--sky-tint/,
      /--line/
    ];
    
    return designTokenPatterns.some(pattern => pattern.test(content));
  }

  usesTailwind(content) {
    const tailwindPatterns = [
      /className="[^"]*"/,
      /className={`[^`]*`}/,
      /className=\{/
    ];
    
    return tailwindPatterns.some(pattern => pattern.test(content));
  }

  estimateSize(content) {
    const lineCount = content.split('\n').length;
    
    if (lineCount < 50) return 'small';
    if (lineCount < 150) return 'medium';
    return 'large';
  }

  identifyPatterns() {
    console.log('📊 Identifying UI component patterns...');
    
    const buttonFiles = this.components.filter(c => c.hasButtonPattern).map(c => c.filePath);
    const inputFiles = this.components.filter(c => c.hasInputPattern).map(c => c.filePath);
    const cardFiles = this.components.filter(c => c.hasCardPattern).map(c => c.filePath);
    const modalFiles = this.components.filter(c => c.hasModalPattern).map(c => c.filePath);
    
    if (buttonFiles.length > 0) {
      this.uiPatterns.set('Button', {
        name: 'Button',
        variantCount: buttonFiles.length,
        files: buttonFiles,
        consistencyScore: this.estimateConsistency(buttonFiles)
      });
    }
    
    if (inputFiles.length > 0) {
      this.uiPatterns.set('FormInput', {
        name: 'FormInput',
        variantCount: inputFiles.length,
        files: inputFiles,
        consistencyScore: this.estimateConsistency(inputFiles)
      });
    }
    
    if (cardFiles.length > 0) {
      this.uiPatterns.set('Card', {
        name: 'Card',
        variantCount: cardFiles.length,
        files: cardFiles,
        consistencyScore: this.estimateConsistency(cardFiles)
      });
    }
    
    if (modalFiles.length > 0) {
      this.uiPatterns.set('Modal', {
        name: 'Modal',
        variantCount: modalFiles.length,
        files: modalFiles,
        consistencyScore: this.estimateConsistency(modalFiles)
      });
    }
  }

  estimateConsistency(files) {
    if (files.length <= 1) return 100;
    
    // Read first few files to check for common patterns
    const samples = files.slice(0, Math.min(3, files.length));
    const patterns = samples.map(file => {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        return this.extractPatterns(content);
      } catch (error) {
        return new Set();
      }
    });
    
    // Find common patterns
    const commonPatterns = new Set(patterns[0]);
    patterns.forEach(patternSet => {
      commonPatterns.forEach(pattern => {
        if (!patternSet.has(pattern)) {
          commonPatterns.delete(pattern);
        }
      });
    });
    
    return Math.round((commonPatterns.size / Math.max(...patterns.map(p => p.size))) * 100);
  }

  extractPatterns(content) {
    const patterns = new Set();
    
    // Look for common Tailwind classes
    const classMatches = content.match(/className="([^"]*)"/g) || [];
    classMatches.forEach(match => {
      const classes = match.replace('className="', '').replace('"', '');
      classes.split(' ').forEach(cls => {
        if (cls && cls.length > 0) {
          patterns.add(`class:${cls}`);
        }
      });
    });
    
    // Look for design tokens
    const tokenMatches = content.match(/--[a-z-]+/g) || [];
    tokenMatches.forEach(token => {
      patterns.add(`token:${token}`);
    });
    
    return patterns;
  }

  generateReport() {
    console.log('\n' + '='.repeat(80));
    console.log('📋 SIMPLE COMPONENT ANALYSIS REPORT');
    console.log('='.repeat(80));
    
    console.log(`\n📊 Total files analyzed: ${this.components.length}`);
    
    // Design token usage
    const usingDesignTokens = this.components.filter(c => c.usesDesignTokens).length;
    const usingTailwind = this.components.filter(c => c.usesTailwind).length;
    
    console.log(`🎨 Using design tokens: ${usingDesignTokens}/${this.components.length} (${Math.round(usingDesignTokens/this.components.length*100)}%)`);
    console.log(`🎨 Using Tailwind: ${usingTailwind}/${this.components.length} (${Math.round(usingTailwind/this.components.length*100)}%)`);
    
    console.log('\n🔍 UI Component Patterns Found:');
    console.log('─'.repeat(80));
    
    this.uiPatterns.forEach((pattern, name) => {
      console.log(`\n${name}:`);
      console.log(`  Variants found: ${pattern.variantCount}`);
      console.log(`  Estimated consistency: ${pattern.consistencyScore}/100`);
      console.log(`  Files:`);
      pattern.files.forEach(file => {
        const relativePath = path.relative(this.rootDir, file);
        console.log(`    • ${relativePath}`);
      });
    });
    
    console.log('\n📁 Component Files Summary:');
    console.log('─'.repeat(80));
    
    this.components.forEach(comp => {
      const relativePath = path.relative(this.rootDir, comp.filePath);
      const patterns = [];
      if (comp.hasButtonPattern) patterns.push('Button');
      if (comp.hasInputPattern) patterns.push('Input');
      if (comp.hasCardPattern) patterns.push('Card');
      if (comp.hasModalPattern) patterns.push('Modal');
      
      console.log(`\n${comp.name} (${comp.size}):`);
      console.log(`  Path: ${relativePath}`);
      console.log(`  Patterns: ${patterns.join(', ') || 'none'}`);
      console.log(`  Uses tokens: ${comp.usesDesignTokens ? '✅' : '❌'}`);
      console.log(`  Uses Tailwind: ${comp.usesTailwind ? '✅' : '❌'}`);
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('💡 RECOMMENDATIONS:');
    console.log('='.repeat(80));
    
    if (this.uiPatterns.size === 0) {
      console.log('\n⚠️  No clear UI component patterns found.');
      console.log('   This suggests components are highly customized or scattered.');
      console.log('   Consider creating standardized Button, Input, Card, and Modal components.');
    } else {
      this.uiPatterns.forEach((pattern, name) => {
        if (pattern.consistencyScore < 60) {
          console.log(`\n⚠️  ${name} patterns show low consistency (${pattern.consistencyScore}/100):`);
          console.log(`   Create unified ${name} component with standardized props and styling.`);
        }
      });
    }
    
    console.log('\n🎯 Refactoring priority (based on variant count):');
    const sortedPatterns = Array.from(this.uiPatterns.entries())
      .sort((a, b) => b[1].variantCount - a[1].variantCount);
    
    sortedPatterns.forEach(([name, pattern], index) => {
      console.log(`  ${index + 1}. ${name} (${pattern.variantCount} variants)`);
    });
    
    // Save report to file
    const reportPath = path.join(this.rootDir, 'simple-component-analysis-report.md');
    this.saveReportToFile(reportPath);
    
    console.log(`\n📄 Report saved to: ${reportPath}`);
  }

  saveReportToFile(filePath) {
    const report = `# Simple Component Analysis Report
Generated: ${new Date().toISOString()}

## Summary
- **Files Analyzed**: ${this.components.length}
- **Using Design Tokens**: ${this.components.filter(c => c.usesDesignTokens).length}
- **Using Tailwind**: ${this.components.filter(c => c.usesTailwind).length}

## UI Component Patterns Found

${Array.from(this.uiPatterns.entries()).map(([name, pattern]) => `
### ${name}
- **Variants Found**: ${pattern.variantCount}
- **Estimated Consistency**: ${pattern.consistencyScore}/100
- **Files**:
${pattern.files.map(file => `  - ${path.relative(this.rootDir, file)}`).join('\n')}
`).join('\n')}

## Component Files Summary

${this.components.map(comp => {
  const patterns = [];
  if (comp.hasButtonPattern) patterns.push('Button');
  if (comp.hasInputPattern) patterns.push('Input');
  if (comp.hasCardPattern) patterns.push('Card');
  if (comp.hasModalPattern) patterns.push('Modal');
  
  return `
### ${comp.name}
- **Path**: ${path.relative(this.rootDir, comp.filePath)}
- **Size**: ${comp.size}
- **Patterns**: ${patterns.join(', ') || 'none'}
- **Uses Design Tokens**: ${comp.usesDesignTokens ? 'Yes' : 'No'}
- **Uses Tailwind**: ${comp.usesTailwind ? 'Yes' : 'No'}
`;
}).join('\n')}

## Recommendations

${this.uiPatterns.size === 0 ? 
  'No clear UI component patterns found. Consider creating standardized Button, Input, Card, and Modal components.' :
  Array.from(this.uiPatterns.entries())
    .filter(([_, pattern]) => pattern.consistencyScore < 60)
    .map(([name, pattern]) => `- **${name}** shows low consistency (${pattern.consistencyScore}/100). Create unified component with standardized props and styling.`)
    .join('\n')}

## Refactoring Priority

${Array.from(this.uiPatterns.entries())
  .sort((a, b) => b[1].variantCount - a[1].variantCount)
  .map(([name, pattern], index) => `${index + 1}. **${name}** (${pattern.variantCount} variants)`)
  .join('\n')}
`;

    fs.writeFileSync(filePath, report);
  }
}

// Run the analysis
if (require.main === module) {
  const analyzer = new SimpleComponentAnalyzer(process.cwd());
  analyzer.analyze().catch(console.error);
}

module.exports = { SimpleComponentAnalyzer };