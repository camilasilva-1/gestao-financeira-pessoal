import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Transacao } from '../types';
import { DialogoFormulario } from './DialogoFormulario';

interface ModalEditarTransacaoProps {
  transacao: Transacao;
  onClose: () => void;
  onSave: (transacaoAtualizada: Transacao) => Promise<void>;
  categorias: string[];
}

const campo = 'mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus-visible:outline-[#c4003d]';

export function ModalEditarTransacao({ transacao, onClose, onSave, categorias }: ModalEditarTransacaoProps) {
  const [form, setForm] = useState({ ...transacao, valor: String(transacao.valor) });
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const salvar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (salvando) return;
    const dialogo = evento.currentTarget.closest('dialog');
    setErro('');
    const valor = Number(form.valor);
    if (!form.descricao.trim() || !Number.isFinite(valor) || valor <= 0 || !form.data
        || (form.tipo === 'DESPESA' && !form.categoria)) {
      setErro('Confira a descrição, o valor, a data e a categoria da despesa.');
      return;
    }

    setSalvando(true);
    try {
      await onSave({ ...form, descricao: form.descricao.trim(), valor, establishment: form.establishment?.trim() || undefined });
      dialogo?.close();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar a transação.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <DialogoFormulario titulo="Editar transação" onClose={onClose} ocupado={salvando}>
      <form onSubmit={salvar} className="space-y-3">
        <label className="block text-sm font-medium">Descrição
          <input required className={campo} value={form.descricao} onChange={e => setForm({ ...form, descricao: e.target.value })} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">Valor (R$)
            <input type="number" min="0.01" step="0.01" required className={campo} value={form.valor}
              onChange={e => setForm({ ...form, valor: e.target.value })} />
          </label>
          <label className="block text-sm font-medium">Data
            <input type="date" required className={campo} value={form.data} onChange={e => setForm({ ...form, data: e.target.value })} />
          </label>
          <label className="block text-sm font-medium">Tipo
            <select className={campo} value={form.tipo}
              onChange={e => setForm({ ...form, tipo: e.target.value === 'RECEITA' ? 'RECEITA' : 'DESPESA' })}>
              <option value="RECEITA">Receita</option><option value="DESPESA">Despesa</option>
            </select>
          </label>
          <label className="block text-sm font-medium">Categoria
            <select className={campo} required={form.tipo === 'DESPESA'} value={form.categoria ?? ''}
              onChange={e => setForm({ ...form, categoria: e.target.value })}>
              <option value="">{form.tipo === 'RECEITA' ? 'Sem categoria' : 'Selecione uma categoria'}</option>
              {categorias.map(cat => <option key={cat}>{cat}</option>)}
            </select>
          </label>
        </div>
        <label className="block text-sm font-medium">Estabelecimento · opcional
          <input className={campo} value={form.establishment ?? ''} onChange={e => setForm({ ...form, establishment: e.target.value })} />
        </label>
        <label className="flex min-h-10 items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={form.recorrente ?? false} onChange={e => setForm({ ...form, recorrente: e.target.checked })} />
          Transação recorrente
        </label>
        {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button type="button" onClick={e => e.currentTarget.closest('dialog')?.close()} disabled={salvando}
            className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60">Cancelar</button>
          <button type="submit" disabled={salvando}
            className="rounded-xl bg-[#c4003d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#a00032] disabled:opacity-60">
            {salvando ? 'Salvando…' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </DialogoFormulario>
  );
}
