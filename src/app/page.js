'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function Home() {
  const [transacoes, setTransacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    buscarDados();
  }, []);

  async function buscarDados() {
    const { data } = await supabase
      .from('transacoes')
      .select('*, categorias(nome)')
      .order('data', { ascending: false })
      .limit(10);

    setTransacoes(data || []);
    setCarregando(false);
  }

  const entradas = transacoes
    .filter((t) => t.tipo === 'entrada')
    .reduce((acc, t) => acc + Number(t.valor), 0);

  const saidas = transacoes
    .filter((t) => t.tipo === 'saida')
    .reduce((acc, t) => acc + Number(t.valor), 0);

  const saldo = entradas - saidas;

  const formatarMoeda = (valor) =>
    valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <main className="min-h-screen bg-gray-100 p-6">

      {/* Cabeçalho */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Controle de Gastos</h1>
          <p className="text-gray-500 mt-1">Painel financeiro da empresa</p>
        </div>
        <Link
          href="/lancamentos"
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2 rounded-xl transition"
        >
          + Novo Lançamento
        </Link>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow p-6">
          <p className="text-sm text-gray-500 mb-1">Saldo Atual</p>
          <p className={`text-3xl font-bold ${saldo >= 0 ? 'text-blue-600' : 'text-red-500'}`}>
            {formatarMoeda(saldo)}
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow p-6">
          <p className="text-sm text-gray-500 mb-1">Entradas</p>
          <p className="text-3xl font-bold text-green-600">{formatarMoeda(entradas)}</p>
        </div>
        <div className="bg-white rounded-2xl shadow p-6">
          <p className="text-sm text-gray-500 mb-1">Saídas</p>
          <p className="text-3xl font-bold text-red-500">{formatarMoeda(saidas)}</p>
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Transações Recentes</h2>

        {carregando ? (
          <p className="text-gray-400 text-sm">Carregando...</p>
        ) : transacoes.length === 0 ? (
          <p className="text-gray-400 text-sm">Nenhuma transação encontrada. Adicione um lançamento!</p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-400 text-sm border-b">
                <th className="pb-3">Descrição</th>
                <th className="pb-3">Categoria</th>
                <th className="pb-3">Data</th>
                <th className="pb-3 text-right">Valor</th>
              </tr>
            </thead>
            <tbody>
              {transacoes.map((t) => (
                <tr key={t.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-3 font-medium text-gray-700">{t.descricao}</td>
                  <td className="py-3 text-gray-500 text-sm">{t.categorias?.nome || '—'}</td>
                  <td className="py-3 text-gray-500 text-sm">
                    {new Date(t.data + 'T00:00:00').toLocaleDateString('pt-BR')}
                  </td>
                  <td className={`py-3 text-right font-semibold ${t.tipo === 'entrada' ? 'text-green-600' : 'text-red-500'}`}>
                    {t.tipo === 'entrada' ? '+' : '-'} {formatarMoeda(Number(t.valor))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </main>
  );
}