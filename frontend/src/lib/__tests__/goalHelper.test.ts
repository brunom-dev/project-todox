import { describe, expect, it } from 'vitest';
import {
  formatCurrencyBRL,
  parseGoalDescription,
  sanitizeExternalUrl,
  serializeGoalDescription,
} from '../goalHelper';

describe('goalHelper — Metas de Compra e Sanitização de URLs (XSS)', () => {
  describe('sanitizeExternalUrl', () => {
    it('aceita URLs válidas http e https', () => {
      expect(sanitizeExternalUrl('https://loja.exemplo.com/produto?id=1')).toBe(
        'https://loja.exemplo.com/produto?id=1'
      );
      expect(sanitizeExternalUrl('  http://exemplo.com/item  ')).toBe(
        'http://exemplo.com/item'
      );
    });

    it('rejeita esquemas perigosos e entradas inválidas', () => {
      expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
      expect(sanitizeExternalUrl('JAVASCRIPT:void(0)')).toBeNull();
      expect(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
      expect(sanitizeExternalUrl('ftp://files.exemplo.com/a')).toBeNull();
      expect(sanitizeExternalUrl('texto-sem-protocolo')).toBeNull();
      expect(sanitizeExternalUrl('')).toBeNull();
      expect(sanitizeExternalUrl(null)).toBeNull();
    });
  });

  describe('parseGoalDescription & serializeGoalDescription', () => {
    it('neutraliza productUrl malicioso embutido em tags existentes', () => {
      const maliciousDescription =
        'Notebook para estudos\n\n<!-- TODOX_PURCHASE: {"isPurchase":true,"targetPrice":4500,"productUrl":"javascript:alert(document.cookie)"} -->';

      const parsed = parseGoalDescription(maliciousDescription);

      expect(parsed.isPurchase).toBe(true);
      expect(parsed.cleanDescription).toBe('Notebook para estudos');
      expect(parsed.targetPrice).toBe(4500);
      expect(parsed.productUrl).toBeNull();
    });

    it('serializa e lê corretamente uma meta de compra com URL segura', () => {
      const serialized = serializeGoalDescription('Monitor 27 polegadas', {
        isPurchase: true,
        targetPrice: 1899.9,
        productUrl: 'https://loja.exemplo.com/monitor',
      });

      const parsed = parseGoalDescription(serialized);

      expect(parsed).toEqual({
        cleanDescription: 'Monitor 27 polegadas',
        isPurchase: true,
        targetPrice: 1899.9,
        productUrl: 'https://loja.exemplo.com/monitor',
      });
    });

    it('descarta productUrl inseguro durante a serialização', () => {
      const serialized = serializeGoalDescription('Item teste', {
        isPurchase: true,
        targetPrice: 100,
        productUrl: 'javascript:alert(1)',
      });

      const parsed = parseGoalDescription(serialized);
      expect(parsed.productUrl).toBeNull();
    });

    it('mantém retrocompatibilidade com descrições simples sem tag', () => {
      const parsed = parseGoalDescription('Concluir todas as matérias com média >= 8');

      expect(parsed).toEqual({
        cleanDescription: 'Concluir todas as matérias com média >= 8',
        isPurchase: false,
        targetPrice: null,
        productUrl: null,
      });
    });
  });

  describe('formatCurrencyBRL', () => {
    it('formata valores numéricos em Real brasileiro', () => {
      const formatted = formatCurrencyBRL(3500.5);
      expect(formatted).toContain('3.500,50');
      expect(formatted).toContain('R$');
    });
  });
});
