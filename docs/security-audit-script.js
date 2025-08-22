#!/usr/bin/env node

/**
 * Script de Auditoria de Segurança - StayFocus
 * Detecta automaticamente as vulnerabilidades identificadas na matriz de segurança
 */

const fs = require('fs');
const path = require('path');

class SecurityAuditor {
  constructor() {
    this.vulnerabilities = [];
    this.criticalCount = 0;
    this.highCount = 0;
    this.mediumCount = 0;
  }

  // Adicionar vulnerabilidade encontrada
  addVulnerability(type, file, line, description, severity = 'MEDIUM') {
    this.vulnerabilities.push({
      type,
      file,
      line,
      description,
      severity,
      timestamp: new Date().toISOString()
    });

    switch(severity) {
      case 'CRITICAL': this.criticalCount++; break;
      case 'HIGH': this.highCount++; break;
      case 'MEDIUM': this.mediumCount++; break;
    }
  }

  // Verificar middleware.ts
  auditMiddleware() {
    console.log('🔍 Auditando middleware.ts...');
    
    try {
      const middlewareContent = fs.readFileSync('middleware.ts', 'utf8');
      const lines = middlewareContent.split('\n');

      lines.forEach((line, index) => {
        const lineNum = index + 1;

        // Verificar autoRefreshToken desabilitado
        if (line.includes('autoRefreshToken: false')) {
          this.addVulnerability(
            'AUTO_REFRESH_DISABLED',
            'middleware.ts',
            lineNum,
            'autoRefreshToken está desabilitado - sessões expiram sem renovação',
            'CRITICAL'
          );
        }

        // Verificar fallback permissivo
        if (line.includes('permitindo acesso') && line.includes('cookies auth')) {
          this.addVulnerability(
            'PERMISSIVE_FALLBACK',
            'middleware.ts',
            lineNum,
            'Fallback permissivo permite bypass de autenticação com cookies',
            'CRITICAL'
          );
        }

        // Verificar headers de segurança incompletos
        if (line.includes('X-Frame-Options') && !middlewareContent.includes('Content-Security-Policy')) {
          this.addVulnerability(
            'INCOMPLETE_SECURITY_HEADERS',
            'middleware.ts',
            lineNum,
            'Headers de segurança incompletos - faltam CSP, HSTS',
            'MEDIUM'
          );
        }
      });

    } catch (error) {
      console.error('❌ Erro ao auditar middleware:', error.message);
    }
  }

  // Verificar hooks/use-auth.ts
  auditAuthHook() {
    console.log('🔍 Auditando hooks/use-auth.ts...');
    
    try {
      const authContent = fs.readFileSync('hooks/use-auth.ts', 'utf8');
      const lines = authContent.split('\n');

      // Verificar se é client-side
      if (authContent.includes('"use client"')) {
        this.addVulnerability(
          'CLIENT_SIDE_AUTH',
          'hooks/use-auth.ts',
          1,
          'Hook de autenticação roda no cliente - vulnerável a bypass via DevTools',
          'CRITICAL'
        );
      }

      lines.forEach((line, index) => {
        const lineNum = index + 1;

        // Verificar token validation inadequada
        if (line.includes('console.warn') && line.includes('Token inválido')) {
          this.addVulnerability(
            'WEAK_TOKEN_VALIDATION',
            'hooks/use-auth.ts',
            lineNum,
            'Validação de token inadequada - apenas warning sem re-autenticação',
            'HIGH'
          );
        }
      });

    } catch (error) {
      console.error('❌ Erro ao auditar auth hook:', error.message);
    }
  }

  // Verificar .env.local
  auditEnvironmentFile() {
    console.log('🔍 Auditando .env.local...');
    
    if (fs.existsSync('.env.local')) {
      this.addVulnerability(
        'EXPOSED_SECRETS',
        '.env.local',
        1,
        'Arquivo .env.local presente no repositório - chaves expostas',
        'CRITICAL'
      );

      try {
        const envContent = fs.readFileSync('.env.local', 'utf8');
        if (envContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY')) {
          this.addVulnerability(
            'PUBLIC_API_KEYS',
            '.env.local',
            2,
            'Chave anônima do Supabase exposta publicamente',
            'CRITICAL'
          );
        }
      } catch (error) {
        console.error('❌ Erro ao ler .env.local:', error.message);
      }
    }
  }

  // Verificar filtros manuais user_id
  auditManualFilters() {
    console.log('🔍 Auditando filtros manuais user_id...');
    
    const searchDirs = ['app', 'components', 'hooks'];
    let filterCount = 0;

    searchDirs.forEach(dir => {
      if (fs.existsSync(dir)) {
        this.scanDirectoryForFilters(dir, filterCount);
      }
    });

    if (filterCount > 50) {
      this.addVulnerability(
        'EXCESSIVE_MANUAL_FILTERS',
        'Multiple files',
        0,
        `${filterCount}+ filtros manuais .eq("user_id") encontrados - RLS ausente`,
        'CRITICAL'
      );
    }
  }

  // Escanear diretório recursivamente
  scanDirectoryForFilters(dirPath, filterCount) {
    const items = fs.readdirSync(dirPath);

    items.forEach(item => {
      const fullPath = path.join(dirPath, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory() && !item.startsWith('.')) {
        this.scanDirectoryForFilters(fullPath, filterCount);
      } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          const lines = content.split('\n');

          lines.forEach((line, index) => {
            if (line.includes('.eq("user_id"') || line.includes('.eq(\'user_id\'') || 
                line.includes('user_id: user?.id')) {
              filterCount++;
              
              if (filterCount <= 10) { // Reportar apenas os primeiros 10 para não poluir
                this.addVulnerability(
                  'MANUAL_USER_FILTER',
                  fullPath,
                  index + 1,
                  'Filtro manual user_id - deveria usar RLS',
                  'HIGH'
                );
              }
            }
          });
        } catch (error) {
          // Ignorar erros de leitura de arquivo
        }
      }
    });
  }

  // Verificar lib/supabase.ts
  auditSupabaseConfig() {
    console.log('🔍 Auditando lib/supabase.ts...');
    
    try {
      const supabaseContent = fs.readFileSync('lib/supabase.ts', 'utf8');
      const lines = supabaseContent.split('\n');

      lines.forEach((line, index) => {
        const lineNum = index + 1;

        // Verificar localStorage usage
        if (line.includes('window.localStorage')) {
          this.addVulnerability(
            'INSECURE_STORAGE',
            'lib/supabase.ts',
            lineNum,
            'Uso de localStorage para tokens - vulnerável a XSS',
            'MEDIUM'
          );
        }

        // Verificar detectSessionInUrl
        if (line.includes('detectSessionInUrl: true')) {
          this.addVulnerability(
            'URL_SESSION_DETECTION',
            'lib/supabase.ts',
            lineNum,
            'detectSessionInUrl habilitado - pode ser explorado',
            'MEDIUM'
          );
        }
      });

    } catch (error) {
      console.error('❌ Erro ao auditar supabase config:', error.message);
    }
  }

  // Verificar ausência de proteções
  auditMissingProtections() {
    console.log('🔍 Verificando proteções ausentes...');

    // Verificar CSRF protection
    if (!this.fileContainsPattern('middleware.ts', 'csrf') && 
        !this.fileContainsPattern('next.config.mjs', 'csrf')) {
      this.addVulnerability(
        'NO_CSRF_PROTECTION',
        'Application',
        0,
        'Proteção CSRF ausente - vulnerável a ataques cross-site',
        'HIGH'
      );
    }

    // Verificar rate limiting
    if (!this.fileContainsPattern('middleware.ts', 'ratelimit') && 
        !this.fileContainsPattern('middleware.ts', 'rate-limit')) {
      this.addVulnerability(
        'NO_RATE_LIMITING',
        'Application',
        0,
        'Rate limiting ausente - vulnerável a ataques de força bruta',
        'HIGH'
      );
    }

    // Verificar RBAC
    if (!this.directoryContainsPattern('lib', 'role') && 
        !this.directoryContainsPattern('lib', 'permission')) {
      this.addVulnerability(
        'NO_RBAC',
        'Application',
        0,
        'Sistema RBAC ausente - todos usuários têm mesmo nível de acesso',
        'HIGH'
      );
    }
  }

  // Verificar se arquivo contém padrão
  fileContainsPattern(filePath, pattern) {
    try {
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');
        return content.toLowerCase().includes(pattern.toLowerCase());
      }
    } catch (error) {
      // Ignorar erros
    }
    return false;
  }

  // Verificar se diretório contém padrão
  directoryContainsPattern(dirPath, pattern) {
    try {
      if (fs.existsSync(dirPath)) {
        const items = fs.readdirSync(dirPath);
        return items.some(item => {
          const fullPath = path.join(dirPath, item);
          if (fs.statSync(fullPath).isFile()) {
            return this.fileContainsPattern(fullPath, pattern);
          }
          return false;
        });
      }
    } catch (error) {
      // Ignorar erros
    }
    return false;
  }

  // Executar auditoria completa
  runFullAudit() {
    console.log('🚨 Iniciando Auditoria de Segurança - StayFocus\n');
    
    this.auditMiddleware();
    this.auditAuthHook();
    this.auditEnvironmentFile();
    this.auditManualFilters();
    this.auditSupabaseConfig();
    this.auditMissingProtections();

    this.generateReport();
  }

  // Gerar relatório
  generateReport() {
    console.log('\n📊 RELATÓRIO DE AUDITORIA DE SEGURANÇA');
    console.log('=====================================\n');

    // Resumo
    console.log(`🔴 CRÍTICAS: ${this.criticalCount}`);
    console.log(`🟠 ALTAS: ${this.highCount}`);
    console.log(`🟡 MÉDIAS: ${this.mediumCount}`);
    console.log(`📊 TOTAL: ${this.vulnerabilities.length}\n`);

    // Status geral
    if (this.criticalCount > 0) {
      console.log('🚨 STATUS: CRÍTICO - Ação imediata necessária\n');
    } else if (this.highCount > 0) {
      console.log('⚠️ STATUS: ALTO RISCO - Correção em 48h\n');
    } else if (this.mediumCount > 0) {
      console.log('🟡 STATUS: RISCO MÉDIO - Correção na próxima sprint\n');
    } else {
      console.log('✅ STATUS: SEGURO - Nenhuma vulnerabilidade encontrada\n');
    }

    // Vulnerabilidades por severidade
    ['CRITICAL', 'HIGH', 'MEDIUM'].forEach(severity => {
      const vulns = this.vulnerabilities.filter(v => v.severity === severity);
      if (vulns.length > 0) {
        const emoji = severity === 'CRITICAL' ? '🔴' : severity === 'HIGH' ? '🟠' : '🟡';
        console.log(`${emoji} ${severity} (${vulns.length}):`);
        vulns.forEach(vuln => {
          console.log(`  • ${vuln.type}: ${vuln.description}`);
          console.log(`    📁 ${vuln.file}${vuln.line > 0 ? `:${vuln.line}` : ''}`);
        });
        console.log('');
      }
    });

    // Próximos passos
    console.log('🛠️ PRÓXIMOS PASSOS:');
    if (this.criticalCount > 0) {
      console.log('1. 🚨 EMERGENCIAL: Corrigir vulnerabilidades críticas');
      console.log('2. 🔒 Implementar RLS no Supabase');
      console.log('3. 🗝️ Remover .env.local do repositório');
      console.log('4. 🛡️ Corrigir middleware de autenticação');
    }
    if (this.highCount > 0) {
      console.log('5. 🔐 Implementar CSRF protection');
      console.log('6. ⏱️ Adicionar rate limiting');
      console.log('7. 👥 Implementar sistema RBAC');
    }
    if (this.mediumCount > 0) {
      console.log('8. 🔒 Melhorar headers de segurança');
      console.log('9. 🍪 Migrar para httpOnly cookies');
    }

    // Salvar relatório
    this.saveReport();
  }

  // Salvar relatório em arquivo
  saveReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        critical: this.criticalCount,
        high: this.highCount,
        medium: this.mediumCount,
        total: this.vulnerabilities.length
      },
      vulnerabilities: this.vulnerabilities
    };

    const reportPath = `docs/security-audit-${Date.now()}.json`;
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n💾 Relatório salvo em: ${reportPath}`);
  }
}

// Executar auditoria
if (require.main === module) {
  const auditor = new SecurityAuditor();
  auditor.runFullAudit();
}

module.exports = SecurityAuditor;