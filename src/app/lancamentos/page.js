'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function Lancamentos() {
  const [categorias, setCategorias] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState(null);

  const [form, setForm] = useState({
    descricao: '',
    valor: '',
    tipo: 'saida',
    categoria_id: '',
    data: new Date().toISOString().split('T')[0],
    observacao: '',
  });

  // Busca as categorias do banco ao carregar a página
  useEffect(() => {
    buscarCategorias();
  }, []);

  // Filtra categorias conforme o tipo selecionado
  const categoriasFiltradas = categorias.filter((c) => c.tipo === form.tipo);

  async function buscarCategorias() {
    const { data } = await supabase.from('categorias').select('*').order('nome');
    setCategorias(data || []);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      // Se mudar o tipo, limpa a categoria
      ...(name === 'tipo' ? { categoria_id: '' } : {}),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setCarregando(true);
    setMensagem(null);

    const { error } = await supabase.from('transacoes').insert([
      {
        descricao: form.descricao,
        valor: parseFloat(form.valor),
        tipo: form.tipo,
        categoria_id: form.categoria_id || null,
        data: form.data,
        observacao: form.observacao,
      },
    ]);

    if (error) {
      setMensagem({ tipo: 'erro', texto: 'Erro ao salvar. Tente novamente.' });
    } else {
      setMensagem({ tipo: 'sucesso', texto: 'Lançamento salvo com sucesso!' });
      setForm({
        descricao: '',
        valor: '',
        tipo: 'saida',
        categoria_id: '',
        data: new Date().toISOString().split('T')[0],
        observacao: '',
      });
    }

    setCarregando(false);
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">

      {/* Cabeçalho */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Novo Lançamento</h1>
          <p className="text-gray-500 mt-1">Registre uma entrada ou saída financeira</p>
        </div>
        <Link href="/" className="text-blue-600 hover:underline text-sm">
          ← Voltar ao Dashboard
        </Link>
      </div>

      {/* Formulário */}
      <div className="bg-white rounded-2xl shadow p-8 max-w-2xl mx-auto">

        {/* Mensagem de feedback */}
        {mensagem && (
          <div className={`mb-6 p-4 rounded-xl text-sm font-medium ${
            mensagem.tipo === 'sucesso'
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}>
            {mensagem.texto}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Tipo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tipo</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, tipo: 'entrada', categoria_id: '' }))}
                className={`flex-1 py-3 rounded-xl font-semibold transition ${
                  form.tipo === 'entrada'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                ↑ Entrada
              </button>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, tipo: 'saida', categoria_id: '' }))}
                className={`flex-1 py-3 rounded-xl font-semibold transition ${
                  form.tipo === 'saida'
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                ↓ Saída
              </button>
            </div>
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
            <input
              type="text"
              name="descricao"
              value={form.descricao}
              onChange={handleChange}
              required
              placeholder="Ex: Pagamento de fornecedor"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Valor e Data */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$)</label>
              <input
                type="number"
                name="valor"
                value={form.valor}
                onChange={handleChange}
                required
                min="0.01"
                step="0.01"
                placeholder="0,00"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
              <input
                type="date"
                name="data"
                value={form.data}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>

          {/* Categoria */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
            <select
              name="categoria_id"
              value={form.categoria_id}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="">Selecione uma categoria</option>
              {categoriasFiltradas.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nome}
                </option>
              ))}
            </select>
          </div>

          {/* Observação */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Observação (opcional)</label>
            <textarea
              name="observacao"
              value={form.observacao}
              onChange={handleChange}
              rows={3}
              placeholder="Alguma observação adicional..."
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Botão */}
          <button
            type="submit"
            disabled={carregando}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50"
          >
            {carregando ? 'Salvando...' : 'Salvar Lançamento'}
          </button>

        </form>
      </div>
    </main>
  );
}