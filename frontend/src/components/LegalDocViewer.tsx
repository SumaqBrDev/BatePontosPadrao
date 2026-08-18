import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Loader2, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import { btnOutline } from './ui';
import BrandMark from './BrandMark';

export interface DocumentoLegalPublico {
  tipo: string;
  slug: string;
  versao: number;
  titulo: string;
  conteudoMd: string;
  hash: string;
  vigenteDesde: string;
}

/**
 * Renderização SEGURA de markdown controlado: nenhum HTML arbitrário é
 * injetado (sem dangerouslySetInnerHTML). O conteúdo vem do backend
 * (`tb_documentos_legais`), mas mesmo assim o renderizador só produz
 * elementos React: headings, blockquote, lista e parágrafo.
 */
function renderInline(texto: string): React.ReactNode[] {
  // Negrito **...** e itálico _..._ — sem HTML
  const partes = texto.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).filter(Boolean);
  return partes.map((parte, i) => {
    if (parte.startsWith('**') && parte.endsWith('**')) {
      return <strong key={i}>{parte.slice(2, -2)}</strong>;
    }
    if (parte.startsWith('_') && parte.endsWith('_')) {
      return <em key={i}>{parte.slice(1, -1)}</em>;
    }
    return <span key={i}>{parte}</span>;
  });
}

function renderMarkdown(conteudo: string): React.ReactNode[] {
  const linhas = conteudo.split('\n');
  const saida: React.ReactNode[] = [];
  let lista: string[] = [];
  let citacao: string[] = [];
  let chave = 0;

  const flushLista = () => {
    if (lista.length > 0) {
      saida.push(
        <ul key={`ul-${chave++}`} className="my-3 list-disc space-y-1 pl-6">
          {lista.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      lista = [];
    }
  };

  const flushCitacao = () => {
    if (citacao.length > 0) {
      saida.push(
        <blockquote key={`bq-${chave++}`} className="my-3 rounded-r-lg border-l-4 border-amber-400 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
          {citacao.map((linha, i) => (
            <p key={i} className={i > 0 ? 'mt-1' : ''}>{renderInline(linha)}</p>
          ))}
        </blockquote>
      );
      citacao = [];
    }
  };

  for (const linha of linhas) {
    const l = linha.trimEnd();
    if (l.startsWith('> ')) {
      flushLista();
      citacao.push(l.slice(2));
      continue;
    }
    flushCitacao();
    if (l.startsWith('### ')) {
      flushLista();
      saida.push(<h3 key={chave++} className="mt-5 text-base font-bold text-slate-900">{renderInline(l.slice(4))}</h3>);
    } else if (l.startsWith('## ')) {
      flushLista();
      saida.push(<h2 key={chave++} className="mt-6 text-lg font-bold text-slate-900">{renderInline(l.slice(3))}</h2>);
    } else if (l.startsWith('# ')) {
      flushLista();
      saida.push(<h1 key={chave++} className="mt-2 text-xl font-extrabold text-slate-900">{renderInline(l.slice(2))}</h1>);
    } else if (l.startsWith('- ')) {
      lista.push(l.slice(2));
    } else if (l.trim() === '') {
      flushLista();
    } else {
      flushLista();
      saida.push(<p key={chave++} className="mt-3 text-sm leading-7 text-slate-700">{renderInline(l)}</p>);
    }
  }
  flushLista();
  flushCitacao();

  return saida;
}

interface Props {
  tipo: string;
  tituloPagina: string;
}

export default function LegalDocViewer({ tipo, tituloPagina }: Props) {
  const navigate = useNavigate();
  const [doc, setDoc] = useState<DocumentoLegalPublico | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro('');
    try {
      const { data } = await api.get<{ sucesso: boolean; dados: DocumentoLegalPublico }>(
        `/public/legal-docs/${tipo}`
      );
      if (data.sucesso && data.dados) {
        setDoc(data.dados);
      } else {
        setErro('Documento não disponível no momento.');
      }
    } catch {
      setErro('Não foi possível carregar o documento. Tente novamente em instantes.');
    } finally {
      setLoading(false);
    }
  }, [tipo]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const dataVigencia = doc?.vigenteDesde
    ? new Date(doc.vigenteDesde).toLocaleDateString('pt-BR')
    : '';

  return (
    <div className="min-h-[100dvh] bg-[#f4f7fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between px-4 sm:px-6">
          <a href="/" className="flex items-center" aria-label="Ir para o início">
            <BrandMark variant="horizontal" tone="light" className="max-w-[150px] sm:max-w-[180px]" />
          </a>
          <div className="flex items-center gap-2">
            <nav aria-label="Documentos legais" className="hidden items-center gap-1 text-xs font-semibold text-slate-500 sm:flex">
              <a href="/termos" className={`rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-100 hover:text-slate-900${tipo === 'terms' ? ' bg-slate-100 text-slate-900' : ''}`}>Termos</a>
              <a href="/privacidade" className={`rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-100 hover:text-slate-900${tipo === 'privacy' ? ' bg-slate-100 text-slate-900' : ''}`}>Privacidade</a>
              <a href="/cookies" className={`rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-100 hover:text-slate-900${tipo === 'cookies' ? ' bg-slate-100 text-slate-900' : ''}`}>Cookies</a>
            </nav>
            <button
              onClick={() => navigate(-1)}
              className={`${btnOutline} px-3 py-2 text-xs`}
            >
              <ArrowLeft size={14} /> Voltar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.07)] sm:p-10">
          {loading && (
            <div className="flex items-center justify-center gap-3 py-20 text-slate-500">
              <Loader2 size={20} className="animate-spin text-primary" />
              Carregando documento...
            </div>
          )}

          {!loading && erro && (
            <div className="py-10 text-center">
              <AlertTriangle size={32} className="mx-auto mb-4 text-amber-500" />
              <h1 className="text-lg font-bold text-slate-900">{tituloPagina}</h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{erro}</p>
              <button
                onClick={() => void carregar()}
                className={`${btnOutline} mt-6`}
              >
                Tentar novamente
              </button>
            </div>
          )}

          {!loading && doc && (
            <article>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                    <FileText size={12} className="mr-1 inline" />
                    Documento legal
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
                    {doc.titulo}
                  </h1>
                  <p className="mt-1 text-xs text-slate-500">
                    Versão {doc.versao} · Vigente desde {dataVigencia}
                  </p>
                </div>
                <span
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-[11px] text-slate-500"
                  title={`Hash SHA-256: ${doc.hash}`}
                >
                  #{doc.hash.slice(0, 10)}…
                </span>
              </div>

              <div className="pt-2">{renderMarkdown(doc.conteudoMd)}</div>

              <p className="mt-8 border-t border-slate-200 pt-4 text-[11px] leading-5 text-slate-400">
                Referência do documento: versão {doc.versao} · hash SHA-256{' '}
                <span className="font-mono">{doc.hash}</span>
              </p>
            </article>
          )}
        </div>
      </main>
    </div>
  );
}
