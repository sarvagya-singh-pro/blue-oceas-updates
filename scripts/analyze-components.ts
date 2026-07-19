#!/usr/bin/env ts-node

/**
 * Component Analysis Tool for Blue Ocean Design Audit (Enhanced)
 * Scans existing frontend components and identifies UI primitives using AST parsing
 * Generates component inventory report with consistency metrics for design audit
 * Validates: Requirements 1.1, 1.2, 1.5
 */

import * as fs from 'fs';
import * as path from 'path';
import * as parser from '@babel/parser';
import traverse from '@babel/traverse';
import * as t from '@babel/types';

interface ComponentInfo {
  name: string;
  filePath: string;
  type: 'functional' | 'class' | 'unknown';
  props: string[];
  propTypes: Map<string, string>; // prop name -> inferred type
  hasClassNameProp: boolean;
  usesDesignTokens: boolean;
  usesTailwind: boolean;
  domElements: Set<string>;
  domStructure: string[]; // Hierarchical DOM structure for comparison
  uiPrimitives: Set<string>; // Button, Input, Card, Modal, Navigation patterns
  estimatedComplexity: 'low' | 'medium' | 'high';
  lineCount: number;
  hasVariants: boolean;
  variantProps: Set<string>; // Props that create visual variants
  defaultValues: Map<string, string>; // Default prop values
  eventHandlers: Set<string>; // onClick, onChange, etc.
  cssClasses: Set<string>; // CSS class names used
}

interface UIComponentPattern {
  name: string;
  variantCount: number;
  files: string[];
  props: Set<string>;
  propTypes: Map<string, Set<string>>; // prop name -> set of types used across variants
  domElements: Set<string>;
  consistencyScore: number;
  designTokenUsage: number; // percentage of variants using design tokens
  hasSizeVariants: boolean;
  hasStateVariants: boolean;
  hasIntentVariants: boolean;
  recommendedProps: string[];
}

class ComponentAnalyzer {
  private components: ComponentInfo[] = [];
  private uiPatterns: Map<string, UIComponentPattern> = new Map();
  private rootDir: string;
  
  // UI primitives from Requirement 1.1: button, input, card, modal, and navigation patterns
  private uiPrimitives = ['Button', 'Input', 'Card', 'Modal'];
  private navigationPatterns = ['Navigation', 'Nav', 'Sidebar', 'Header', 'Menu', 'Tab', 'Tabs', 'Breadcrumb'];
  private designTokens = ['--ink-', '--paper-', '--cornflower-blue', '--ocean-teal', '--coral', '--amber', '--sky-tint', '--line'];
  private brandAccent = '#6C72D6'; // periwinkle from requirement
  private semanticColors = ['ocean-teal', 'coral', 'amber'];
  private variantProps = ['size', 'variant', 'intent', 'state', 'color', 'type', 'disabled', 'loading', 'primary', 'secondary', 'danger'];

  constructor(rootDir: string) {
    this.rootDir = rootDir;
  }

  async analyze(): Promise<void> {
    console.log('🔍 Starting enhanced component analysis...');
    console.log(`📁 Root directory: ${this.rootDir}`);

    // Scan app directory
    await this.scanDirectory(path.join(this.rootDir, 'app'));
    
    // Scan components directory
    await this.scanDirectory(path.join(this.rootDir, 'components'));

    this.identifyPatterns();
    this.generateReport();
  }

  private async scanDirectory(dirPath: string): Promise<void> {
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

  private async analyzeFile(filePath: string): Promise<void> {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lineCount = content.split('\n').length;
      
      // Parse with TypeScript/React support
      const ast = parser.parse(content, {
        sourceType: 'module',
        plugins: ['typescript', 'jsx']
      });

      let componentFound = false;
      let currentComponent: ComponentInfo | null = null;

      traverse(ast, {
        FunctionDeclaration: (nodePath) => {
          const node = nodePath.node;
          const componentName = node.id?.name;
          
          // Check if it's likely a React component (PascalCase convention)
          if (componentName && /^[A-Z]/.test(componentName)) {
            componentFound = true;
            const props = this.extractProps(node);
            const propTypes = this.extractPropTypes(node, content);
            const domElements = this.extractDOMElements(content);
            const uiPrimitives = this.identifyUIPrimitives(componentName, domElements, content);
            const variantProps = this.extractVariantProps(props, propTypes, content);
            
            currentComponent = {
              name: componentName,
              filePath,
              type: 'functional',
              props,
              propTypes,
              hasClassNameProp: this.hasClassNameProp(node),
              usesDesignTokens: this.usesDesignTokens(content),
              usesTailwind: this.usesTailwind(content),
              domElements,
              domStructure: [],
              uiPrimitives,
              estimatedComplexity: this.estimateComplexity(node, content),
              lineCount,
              hasVariants: variantProps.size > 0,
              variantProps,
              defaultValues: new Map(),
              eventHandlers: new Set(),
              cssClasses: new Set(),
            };
            this.components.push(currentComponent);
          }
        },

        VariableDeclaration: (nodePath) => {
          const node = nodePath.node;
          
          // Look for arrow function components: const Component = () => {}
          node.declarations.forEach(decl => {
            if (t.isIdentifier(decl.id) && /^[A-Z]/.test(decl.id.name)) {
              const init = decl.init;
              if (t.isArrowFunctionExpression(init) || 
                  (t.isCallExpression(init) && 
                   t.isIdentifier(init.callee) && 
                   init.callee.name === 'forwardRef')) {
                componentFound = true;
                const props = this.extractProps(init);
                const propTypes = this.extractPropTypes(init, content);
                const domElements = this.extractDOMElements(content);
                const uiPrimitives = this.identifyUIPrimitives(decl.id.name, domElements, content);
                const variantProps = this.extractVariantProps(props, propTypes, content);
                
                currentComponent = {
                  name: decl.id.name,
                  filePath,
                  type: 'functional',
                  props,
                  propTypes,
                  hasClassNameProp: this.hasClassNameProp(init),
                  usesDesignTokens: this.usesDesignTokens(content),
                  usesTailwind: this.usesTailwind(content),
                  domElements,
                  domStructure: [],
                  uiPrimitives,
                  estimatedComplexity: this.estimateComplexity(init, content),
                  lineCount,
                  hasVariants: variantProps.size > 0,
                  variantProps,
                  defaultValues: new Map(),
                  eventHandlers: new Set(),
                  cssClasses: new Set(),
                };
                this.components.push(currentComponent);
              }
            }
          });
        }
      });

      if (!componentFound) {
        // Check for JSX content to identify inline components
        if (content.includes('return (') || content.includes('return <')) {
          const fileName = path.basename(filePath, path.extname(filePath));
          const domElements = this.extractDOMElements(content);
          const uiPrimitives = this.identifyUIPrimitives(fileName, domElements, content);
          
          currentComponent = {
            name: fileName,
            filePath,
            type: 'unknown',
            props: ['unknown'],
            propTypes: new Map(),
            hasClassNameProp: content.includes('className='),
            usesDesignTokens: this.usesDesignTokens(content),
            usesTailwind: this.usesTailwind(content),
            domElements,
            domStructure: [],
            uiPrimitives,
            estimatedComplexity: this.estimateComplexity(null, content),
            lineCount,
            hasVariants: false,
            variantProps: new Set(),
            defaultValues: new Map(),
            eventHandlers: new Set(),
            cssClasses: new Set(),
          };
          this.components.push(currentComponent);
        }
      }

    } catch (error) {
      console.error(`❌ Error analyzing ${filePath}:`, error);
    }
  }

  private extractProps(node: any): string[] {
    const props: string[] = [];
    
    if (t.isFunctionDeclaration(node) || t.isArrowFunctionExpression(node)) {
      const params = node.params;
      if (params.length > 0 && t.isIdentifier(params[0])) {
        // Simple case: (props)
        props.push('props');
      } else if (params.length > 0 && t.isObjectPattern(params[0])) {
        // Destructured props: ({ prop1, prop2 })
        const pattern = params[0];
        pattern.properties.forEach(prop => {
          if (t.isObjectProperty(prop) && t.isIdentifier(prop.key)) {
            props.push(prop.key.name);
          }
        });
      }
    }
    
    return props;
  }

  private extractPropTypes(node: any, content: string): Map<string, string> {
    const propTypes = new Map<string, string>();
    
    if (!node) return propTypes;
    
    // Look for TypeScript interfaces or types
    const interfaceRegex = /interface\s+\w+\s*{([^}]+)}/g;
    const typeRegex = /type\s+\w+\s*=\s*{([^}]+)}/g;
    
    let match;
    while ((match = interfaceRegex.exec(content)) !== null) {
      const interfaceContent = match[1];
      const propLines = interfaceContent.split('\n');
      propLines.forEach(line => {
        const propMatch = line.match(/(\w+)\s*:\s*([^;]+)/);
        if (propMatch) {
          propTypes.set(propMatch[1].trim(), propMatch[2].trim());
        }
      });
    }
    
    while ((match = typeRegex.exec(content)) !== null) {
      const typeContent = match[1];
      const propLines = typeContent.split('\n');
      propLines.forEach(line => {
        const propMatch = line.match(/(\w+)\s*:\s*([^;]+)/);
        if (propMatch) {
          propTypes.set(propMatch[1].trim(), propMatch[2].trim());
        }
      });
    }
    
    return propTypes;
  }

  private hasClassNameProp(node: any): boolean {
    if (!node) return false;
    
    // Check for className in destructured props
    if (t.isFunctionDeclaration(node) || t.isArrowFunctionExpression(node)) {
      const params = node.params;
      if (params.length > 0 && t.isObjectPattern(params[0])) {
        const pattern = params[0];
        return pattern.properties.some(prop => 
          t.isObjectProperty(prop) && 
          t.isIdentifier(prop.key) && 
          prop.key.name === 'className'
        );
      }
    }
    return false;
  }

  private usesDesignTokens(content: string): boolean {
    return this.designTokens.some(token => content.includes(token));
  }

  private usesTailwind(content: string): boolean {
    const tailwindPatterns = [
      /className="[^"]*"/,
      /className={`[^`]*`}/,
      /className=\{/
    ];
    
    return tailwindPatterns.some(pattern => pattern.test(content));
  }

  private extractDOMElements(content: string): Set<string> {
    const domElements = new Set<string>();
    const jsxRegex = /<([A-Z][a-zA-Z0-9]*|[a-z][a-zA-Z0-9]*)/g;
    let match;
    
    while ((match = jsxRegex.exec(content)) !== null) {
      const element = match[1];
      if (!element.startsWith('/') && element !== 'Fragment') {
        domElements.add(element);
      }
    }
    
    return domElements;
  }

  private identifyUIPrimitives(name: string, domElements: Set<string>, content: string): Set<string> {
    const primitives = new Set<string>();
    
    // Check component name
    this.uiPrimitives.forEach(primitive => {
      if (name.toLowerCase().includes(primitive.toLowerCase())) {
        primitives.add(primitive);
      }
    });
    
    // Check DOM elements used
    domElements.forEach(element => {
      this.uiPrimitives.forEach(primitive => {
        if (element.toLowerCase().includes(primitive.toLowerCase())) {
          primitives.add(primitive);
        }
      });
    });
    
    // Check content for patterns
    this.uiPrimitives.forEach(primitive => {
      const pattern = new RegExp(`\\b${primitive}\\b`, 'i');
      if (pattern.test(content)) {
        primitives.add(primitive);
      }
    });
    
    return primitives;
  }

  private extractVariantProps(props: string[], propTypes: Map<string, string>, content: string): Set<string> {
    const variantProps = new Set<string>();
    
    // Check if any props match known variant prop names
    props.forEach(prop => {
      if (this.variantProps.includes(prop.toLowerCase())) {
        variantProps.add(prop);
      }
    });
    
    // Check prop types for variant-like types
    propTypes.forEach((type, prop) => {
      if (type.includes('size') || type.includes('Size')) {
        variantProps.add(prop);
      }
      if (type.includes('variant') || type.includes('Variant')) {
        variantProps.add(prop);
      }
      if (type.includes('intent') || type.includes('Intent')) {
        variantProps.add(prop);
      }
      if (type.includes('state') || type.includes('State')) {
        variantProps.add(prop);
      }
    });
    
    return variantProps;
  }

  private estimateComplexity(node: any, content: string): 'low' | 'medium' | 'high' {
    const lineCount = content.split('\n').length;
    
    if (lineCount < 50) return 'low';
    if (lineCount < 150) return 'medium';
    return 'high';
  }

  private identifyPatterns(): void {
    console.log('📊 Identifying UI component patterns with enhanced analysis...');
    
    // Group by UI primitives
    this.uiPrimitives.forEach(primitive => {
      const matchingComponents = this.components.filter(comp => 
        comp.uiPrimitives.has(primitive)
      );
      
      if (matchingComponents.length > 0) {
        const props = new Set<string>();
        const propTypes = new Map<string, Set<string>>();
        const domElements = new Set<string>();
        let designTokenUsage = 0;
        let hasSizeVariants = false;
        let hasStateVariants = false;
        let hasIntentVariants = false;
        
        matchingComponents.forEach(comp => {
          comp.props.forEach(p => props.add(p));
          comp.domElements.forEach(el => domElements.add(el));
          if (comp.usesDesignTokens) designTokenUsage++;
          
          // Check for variant types
          comp.variantProps.forEach(vp => {
            if (vp.toLowerCase().includes('size')) hasSizeVariants = true;
            if (vp.toLowerCase().includes('state') || vp.toLowerCase().includes('disabled') || vp.toLowerCase().includes('loading')) hasStateVariants = true;
            if (vp.toLowerCase().includes('intent') || vp.toLowerCase().includes('variant') || vp.toLowerCase().includes('color')) hasIntentVariants = true;
            
            // Update prop types
            if (comp.propTypes.has(vp)) {
              const type = comp.propTypes.get(vp)!;
              if (!propTypes.has(vp)) {
                propTypes.set(vp, new Set());
              }
              propTypes.get(vp)!.add(type);
            }
          });
        });
        
        const designTokenPercentage = Math.round((designTokenUsage / matchingComponents.length) * 100);
        const consistencyScore = this.calculateEnhancedConsistencyScore(matchingComponents);
        
        // Determine recommended props based on pattern
        const recommendedProps = this.getRecommendedProps(primitive, hasSizeVariants, hasStateVariants, hasIntentVariants);
        
        this.uiPatterns.set(primitive, {
          name: primitive,
          variantCount: matchingComponents.length,
          files: matchingComponents.map(c => c.filePath),
          props,
          propTypes,
          domElements,
          consistencyScore,
          designTokenUsage: designTokenPercentage,
          hasSizeVariants,
          hasStateVariants,
          hasIntentVariants,
          recommendedProps
        });
      }
    });
  }

  private calculateEnhancedConsistencyScore(components: ComponentInfo[]): number {
    if (components.length <= 1) return 100;
    
    // Calculate consistency based on props, prop types, and DOM elements
    const totalScore = components.reduce((score, comp, index, arr) => {
      if (index === 0) return score;
      
      const prevComp = arr[index - 1];
      let componentScore = 0;
      let maxScore = 0;
      
      // Compare props
      const commonProps = new Set([...prevComp.props].filter(p => comp.props.includes(p)));
      componentScore += commonProps.size;
      maxScore += Math.max(prevComp.props.length, comp.props.length);
      
      // Compare prop types for common props
      commonProps.forEach(prop => {
        const prevType = prevComp.propTypes.get(prop);
        const currType = comp.propTypes.get(prop);
        if (prevType && currType && prevType === currType) {
          componentScore += 1;
        }
        maxScore += 1;
      });
      
      // Compare DOM elements
      const commonDomElements = new Set([...prevComp.domElements].filter(el => comp.domElements.has(el)));
      componentScore += commonDomElements.size;
      maxScore += Math.max(prevComp.domElements.size, comp.domElements.size);
      
      return score + (componentScore / maxScore) * 100;
    }, 0);
    
    return Math.round(totalScore / (components.length - 1));
  }

  private getRecommendedProps(primitive: string, hasSizeVariants: boolean, hasStateVariants: boolean, hasIntentVariants: boolean): string[] {
    const baseProps = ['className', 'children', 'onClick', 'disabled'];
    
    switch (primitive.toLowerCase()) {
      case 'button':
        const buttonProps = [...baseProps];
        if (hasSizeVariants) buttonProps.push('size');
        if (hasIntentVariants) buttonProps.push('variant', 'intent');
        if (hasStateVariants) buttonProps.push('loading', 'disabled');
        return buttonProps;
        
      case 'input':
      case 'select':
      case 'textarea':
      case 'checkbox':
        const inputProps = [...baseProps, 'value', 'onChange', 'placeholder', 'name', 'id'];
        if (hasStateVariants) inputProps.push('disabled', 'readOnly', 'error');
        return inputProps;
        
      case 'card':
        return [...baseProps, 'title', 'subtitle', 'footer', 'padding'];
        
      case 'modal':
      case 'dialog':
        return [...baseProps, 'open', 'onClose', 'title', 'description', 'size'];
        
      default:
        return baseProps;
    }
  }

  private generateReport(): void {
    console.log('\n' + '='.repeat(80));
    console.log('📋 ENHANCED COMPONENT ANALYSIS REPORT');
    console.log('='.repeat(80));
    
    console.log(`\n📊 Total components found: ${this.components.length}`);
    
    // Design token usage
    const usingDesignTokens = this.components.filter(c => c.usesDesignTokens).length;
    const usingTailwind = this.components.filter(c => c.usesTailwind).length;
    const componentsWithVariants = this.components.filter(c => c.hasVariants).length;
    
    console.log(`🎨 Using design tokens: ${usingDesignTokens}/${this.components.length} (${Math.round(usingDesignTokens/this.components.length*100)}%)`);
    console.log(`🎨 Using Tailwind: ${usingTailwind}/${this.components.length} (${Math.round(usingTailwind/this.components.length*100)}%)`);
    console.log(`🔄 Components with variants: ${componentsWithVariants}/${this.components.length} (${Math.round(componentsWithVariants/this.components.length*100)}%)`);
    
    console.log('\n🔍 UI Component Patterns:');
    console.log('─'.repeat(80));
    
    this.uiPatterns.forEach((pattern, name) => {
      console.log(`\n${name}:`);
      console.log(`  Variants: ${pattern.variantCount}`);
      console.log(`  Consistency Score: ${pattern.consistencyScore}/100`);
      console.log(`  Design Token Usage: ${pattern.designTokenUsage}%`);
      console.log(`  Has Size Variants: ${pattern.hasSizeVariants ? '✅' : '❌'}`);
      console.log(`  Has State Variants: ${pattern.hasStateVariants ? '✅' : '❌'}`);
      console.log(`  Has Intent Variants: ${pattern.hasIntentVariants ? '✅' : '❌'}`);
      console.log(`  Common Props: ${Array.from(pattern.props).join(', ') || 'none'}`);
      console.log(`  Recommended Props: ${pattern.recommendedProps.join(', ')}`);
      console.log(`  Files:`);
      pattern.files.forEach(file => {
        const relativePath = path.relative(this.rootDir, file);
        console.log(`    • ${relativePath}`);
      });
    });
    
    console.log('\n📁 All Components:');
    console.log('─'.repeat(80));
    
    this.components.forEach(comp => {
      const relativePath = path.relative(this.rootDir, comp.filePath);
      console.log(`\n${comp.name}:`);
      console.log(`  Path: ${relativePath}`);
      console.log(`  Type: ${comp.type}`);
      console.log(`  Lines: ${comp.lineCount}`);
      console.log(`  Props: ${comp.props.join(', ') || 'none'}`);
      console.log(`  Variants: ${comp.hasVariants ? Array.from(comp.variantProps).join(', ') : 'none'}`);
      console.log(`  Complexity: ${comp.estimatedComplexity}`);
      console.log(`  UI Primitives: ${Array.from(comp.uiPrimitives).join(', ') || 'none'}`);
      console.log(`  Uses tokens: ${comp.usesDesignTokens ? '✅' : '❌'}`);
      console.log(`  Uses Tailwind: ${comp.usesTailwind ? '✅' : '❌'}`);
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('💡 RECOMMENDATIONS:');
    console.log('='.repeat(80));
    
    this.uiPatterns.forEach((pattern, name) => {
      if (pattern.consistencyScore < 70) {
        console.log(`\n⚠️  ${name} has low consistency (${pattern.consistencyScore}/100):`);
        console.log(`   Create unified ${name} component with these props: ${pattern.recommendedProps.join(', ')}`);
      }
    });
    
    console.log('\n🎯 Prioritized refactoring targets:');
    const sortedPatterns = Array.from(this.uiPatterns.entries())
      .sort((a, b) => a[1].consistencyScore - b[1].consistencyScore);
    
    sortedPatterns.forEach(([name, pattern]) => {
      console.log(`  • ${name} (consistency: ${pattern.consistencyScore}/100, variants: ${pattern.variantCount})`);
    });
    
    // Generate refactoring plan
    console.log('\n🛠️  REFACTORING PLAN:');
    console.log('─'.repeat(80));
    
    sortedPatterns.forEach(([name, pattern]) => {
      console.log(`\n${name}:`);
      console.log(`  1. Create unified ${name} component in components/ui/${name.toLowerCase()}.tsx`);
      console.log(`  2. Implement props: ${pattern.recommendedProps.join(', ')}`);
      console.log(`  3. Add TypeScript interfaces for all configurations`);
      if (pattern.hasSizeVariants) console.log(`  4. Implement size variants: small, medium, large`);
      if (pattern.hasStateVariants) console.log(`  5. Implement state variants: disabled, loading, active`);
      if (pattern.hasIntentVariants) console.log(`  6. Implement intent variants: primary, secondary, danger`);
      console.log(`  7. Replace ${pattern.variantCount} existing variants with unified component`);
    });
    
    // Save report to file
    const reportPath = path.join(this.rootDir, 'enhanced-component-analysis-report.md');
    this.saveReportToFile(reportPath);
    
    console.log(`\n📄 Enhanced report saved to: ${reportPath}`);
  }

  private saveReportToFile(filePath: string): void {
    const report = `# Enhanced Component Analysis Report
Generated: ${new Date().toISOString()}

## Summary
- **Total Components**: ${this.components.length}
- **Using Design Tokens**: ${this.components.filter(c => c.usesDesignTokens).length}
- **Using Tailwind**: ${this.components.filter(c => c.usesTailwind).length}
- **Components with Variants**: ${this.components.filter(c => c.hasVariants).length}

## UI Component Patterns

${Array.from(this.uiPatterns.entries()).map(([name, pattern]) => `
### ${name}
- **Variants**: ${pattern.variantCount}
- **Consistency Score**: ${pattern.consistencyScore}/100
- **Design Token Usage**: ${pattern.designTokenUsage}%
- **Has Size Variants**: ${pattern.hasSizeVariants ? 'Yes' : 'No'}
- **Has State Variants**: ${pattern.hasStateVariants ? 'Yes' : 'No'}
- **Has Intent Variants**: ${pattern.hasIntentVariants ? 'Yes' : 'No'}
- **Common Props**: ${Array.from(pattern.props).join(', ') || 'none'}
- **Recommended Props**: ${pattern.recommendedProps.join(', ')}
- **Files**:
${pattern.files.map(file => `  - ${path.relative(this.rootDir, file)}`).join('\n')}
`).join('\n')}

## All Components

${this.components.map(comp => `
### ${comp.name}
- **Path**: ${path.relative(this.rootDir, comp.filePath)}
- **Type**: ${comp.type}
- **Lines**: ${comp.lineCount}
- **Props**: ${comp.props.join(', ') || 'none'}
- **Variants**: ${comp.hasVariants ? Array.from(comp.variantProps).join(', ') : 'none'}
- **Complexity**: ${comp.estimatedComplexity}
- **UI Primitives**: ${Array.from(comp.uiPrimitives).join(', ') || 'none'}
- **Uses Design Tokens**: ${comp.usesDesignTokens ? 'Yes' : 'No'}
- **Uses Tailwind**: ${comp.usesTailwind ? 'Yes' : 'No'}
`).join('\n')}

## Recommendations

${Array.from(this.uiPatterns.entries())
  .filter(([_, pattern]) => pattern.consistencyScore < 70)
  .map(([name, pattern]) => `- **${name}** has low consistency (${pattern.consistencyScore}/100). Create unified component with props: ${pattern.recommendedProps.join(', ')}`)
  .join('\n')}

## Refactoring Priority

${Array.from(this.uiPatterns.entries())
  .sort((a, b) => a[1].consistencyScore - b[1].consistencyScore)
  .map(([name, pattern], index) => `${index + 1}. **${name}** (consistency: ${pattern.consistencyScore}/100, variants: ${pattern.variantCount})`)
  .join('\n')}

## Refactoring Plan

${Array.from(this.uiPatterns.entries())
  .sort((a, b) => a[1].consistencyScore - b[1].consistencyScore)
  .map(([name, pattern]) => `
### ${name}
1. Create unified ${name} component in \`components/ui/${name.toLowerCase()}.tsx\`
2. Implement props: ${pattern.recommendedProps.join(', ')}
3. Add TypeScript interfaces for all configurations
${pattern.hasSizeVariants ? `4. Implement size variants: small, medium, large\n` : ''}${pattern.hasStateVariants ? `5. Implement state variants: disabled, loading, active\n` : ''}${pattern.hasIntentVariants ? `6. Implement intent variants: primary, secondary, danger\n` : ''}7. Replace ${pattern.variantCount} existing variants with unified component
`).join('\n')}
`;

    fs.writeFileSync(filePath, report);
  }
}

// Run the analysis when script is executed directly
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule || process.argv[1]?.includes('analyze-components')) {
  const analyzer = new ComponentAnalyzer(process.cwd());
  analyzer.analyze().catch(console.error);
}

export { ComponentAnalyzer };
