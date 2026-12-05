import { lazy, Suspense, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Crosshair,
  Image as ImageIcon,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  ShieldCheck,
  Shirt,
  Trash2,
  Wrench
} from 'lucide-react';
import './store.css';
import './catalog-products.css';

const ProductViewer = lazy(() => import('./ProductViewer.jsx'));

const CONTACT_URL = 'https://wa.me/5587998110243';
const API = import.meta.env.VITE_API_URL || 'http://localhost:3333/api';
const CART_STORAGE_KEY = 'airsoft-coliseu-cart';
const CART_HISTORY_STORAGE_KEY = 'airsoft-coliseu-cart-history';
const MAX_CART_HISTORY = 100;
const catalogProducts = [
  {
    id: 'sr4-crane-stock',
    categoryId: 'artigos-airsoft',
    name: 'SR4 Crane Stock',
    description: 'Rifle elétrico AEG com gearbox V2 full metal, cano interno de 255 mm e hop-up ajustável.',
    price: 'R$ 1.299,00',
    installment: '12x de R$ 121,99',
    image: '/images/catalog/sr4-crane-stock.jpg',
    viewerImage: '/images/catalog/01-sr4-crane-stock.webp'
  },
  {
    id: 'aps-asr103-m4-cqbr',
    categoryId: 'artigos-airsoft',
    name: 'APS AEG ASR103 M4 CQB/R Electric Blowback',
    description: 'Modelo full metal com gearbox APS Hybrid V2, sistema Electric Blowback e magazine Hi-Cap de 300 BBs.',
    price: 'R$ 1.449,99',
    installment: '12x de R$ 135,99',
    image: '/images/catalog/aps-asr103-m4-cqbr.jpg',
    viewerImage: '/images/catalog/02-aps-asr103-m4-cqb-r.webp'
  },
  {
    id: 'm4-spr-sport-series',
    categoryId: 'artigos-airsoft',
    name: 'M4 SPR Sport Series Full Metal',
    description: 'AEG de construção full metal, com bateria recarregável, design M4 SPR e corpo ergonômico.',
    price: 'R$ 2.299,00',
    installment: '12x de R$ 214,99',
    image: '/images/catalog/m4-spr-sport-series.jpg',
    viewerImage: '/images/catalog/03-m4-spr-sport-series.webp'
  },
  {
    id: 'nemesis-delta-elite',
    categoryId: 'artigos-airsoft',
    name: 'Nemesis Delta Elite 10″',
    description: 'AEG com gatilho eletrônico ECS, construção full metal e sistema de troca rápida de mola.',
    price: 'R$ 2.250,00',
    installment: '12x de R$ 210,00',
    image: '/images/catalog/nemesis-delta-elite.jpg',
    viewerImage: '/images/catalog/04-nemesis-delta-elite-10.webp'
  },
  {
    id: 'm4-punisher-pdw',
    categoryId: 'artigos-airsoft',
    name: 'M4 Punisher PDW with Aether MOSFET',
    description: 'Modelo PDW compacto com MOSFET Aether V2 e gearbox V2 com rolamentos de 8 mm.',
    price: 'R$ 2.680,00',
    installment: '12x de R$ 249,99',
    image: '/images/catalog/m4-punisher-pdw.jpg',
    viewerImage: '/images/catalog/05-m4-punisher-pdw-aether.webp'
  },
  {
    id: 'ares-octarms-km12',
    categoryId: 'artigos-airsoft',
    name: 'Ares Octarms M4 KM12 Keymod AEG',
    description: 'AEG com gatilho eletrônico EFCS, gearbox metálica reforçada e motor High Torque.',
    price: 'R$ 2.649,99',
    installment: '12x de R$ 247,99',
    image: '/images/catalog/ares-octarms-km12.jpg',
    viewerImage: '/images/catalog/06-ares-octarms-m4-km12.webp'
  },
  {
    id: 'classic-army-scar-heavy',
    categoryId: 'artigos-airsoft',
    name: 'Classic Army AEG SCAR Heavy Long MK1-HL with 2.5 gearbox',
    description: 'Modelo com gearbox V2.5 reforçada, cano interno de 485 mm e hop-up ajustável.',
    price: 'R$ 2.719,99',
    installment: '12x de R$ 253,99',
    image: '/images/catalog/classic-army-scar-heavy.jpg',
    viewerImage: '/images/catalog/07-classic-army-scar-hl-mk1.webp'
  },
  {
    id: 'ak-masada-long-dmr',
    categoryId: 'artigos-airsoft',
    name: 'A&K AEG Masada Long DMR Adaptive Combat',
    description: 'Plataforma DMR com construção híbrida, cano interno de 400 mm e magazine de 300 BBs.',
    price: 'R$ 2.719,99',
    installment: '12x de R$ 253,99',
    image: '/images/catalog/ak-masada-long-dmr.jpg',
    viewerImage: '/images/catalog/08-ak-masada-long-dmr.webp'
  },
  {
    id: 'poseidon-m4-punisher-sniper',
    categoryId: 'artigos-airsoft',
    name: 'Poseidon AEG M4 Punisher Sniper with Aether',
    description: 'AEG com gearbox V2 de 8 mm, sistema Quick Spring Change e magazine Mid-Cap de 220 BBs.',
    price: 'R$ 2.709,99',
    installment: '12x de R$ 252,99',
    image: '/images/catalog/poseidon-m4-punisher-sniper.jpg',
    viewerImage: '/images/catalog/09-poseidon-m4-punisher-sniper.webp'
  },
  {
    id: 'krytac-trident-47-spr',
    categoryId: 'artigos-airsoft',
    name: 'Krytac AEG Trident 47 SPR',
    description: 'Modelo com gearbox V2 Nautilus, MOSFET integrado, motor KRYTAC 30K e cano interno de 416 mm.',
    price: 'R$ 3.299,00',
    installment: '12x de R$ 308,99',
    image: '/images/catalog/krytac-trident-47-spr.jpg',
    viewerImage: '/images/catalog/10-krytac-trident-47-spr.webp'
  }
];

catalogProducts.forEach((product) => {
  product.modelUrl = product.modelUrl || null;
  product.images360 = product.images360 || [];
});

function formatCurrency(amountInCents) {
  return (amountInCents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}


// Produtos recebidos do painel administrativo.

function normalizePanelProduct(item) {
  const originalPrice = Math.round(Number(item.price) * 100);
  const promoPrice = Math.round(Number(item.promo) * 100);
  const finalPrice = promoPrice > 0 ? promoPrice : originalPrice;

  const categoryMap = {
    'Equipamentos de Airsoft': 'artigos-airsoft',
    'BBs e munições para airsoft': 'bbs-consumiveis',
    'Máscaras e proteção': 'protecao',
    'Vestuário tático': 'vestimentas',
    'Equipamentos de manutenção': 'artigos-airsoft',
    'Acessórios': 'artigos-airsoft',
    'Outros acessórios': 'artigos-airsoft'
  };

  return {
    id: String(item.id),
    panelProductId: String(item.id),
    categoryId: categoryMap[item.cat] || 'artigos-airsoft',
    name: item.name,
    description: item.desc || 'Consulte a equipe para mais informações.',
    price: formatCurrency(finalPrice),
    priceCents: finalPrice,
    installment: '',
    image: item.img || '',
    viewerImage: '',
    modelUrl: null,
    images360: [],
    stock: Number(item.stock) || 0,
    isPanelProduct: true
  };
}
function getPriceInCents(product) {
  if (Number.isFinite(product.priceCents)) {
    return product.priceCents;
  }

  return Number(String(product.price).replace(/\D/g, ''));
}

function loadCart() {
  try {
    const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!savedCart) {
      return { items: [], error: '' };
    }

    const parsedCart = JSON.parse(savedCart);
    if (!Array.isArray(parsedCart)) {
      return { items: [], error: 'O carrinho salvo é inválido e foi limpo.' };
    }

    const items = parsedCart.filter((item) => (
      item
      && typeof item.productId === 'string'
      && item.productId.length > 0
      && Number.isInteger(item.quantity)
      && item.quantity > 0
      && item.quantity <= 99
    ));

    return {
      items,
      error: items.length === parsedCart.length
        ? ''
        : 'Alguns itens inválidos foram removidos do carrinho salvo.'
    };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { items: [], error: 'Não foi possível ler o carrinho salvo. Ele foi iniciado vazio.' };
    }
    if (error instanceof DOMException) {
      return { items: [], error: 'O navegador bloqueou o acesso ao carrinho salvo.' };
    }
    throw error;
  }
}

function loadCartHistory() {
  try {
    const savedHistory = window.localStorage.getItem(CART_HISTORY_STORAGE_KEY);
    if (!savedHistory) {
      return { entries: [], error: '' };
    }

    const parsedHistory = JSON.parse(savedHistory);
    if (!Array.isArray(parsedHistory)) {
      return { entries: [], error: 'O histórico salvo é inválido.' };
    }

    const entries = parsedHistory.filter((entry) => (
      entry
      && typeof entry.id === 'string'
      && ['added', 'quantity_changed', 'removed'].includes(entry.action)
      && typeof entry.productId === 'string'
      && entry.productId.length > 0
      && Number.isInteger(entry.quantity)
      && entry.quantity > 0
      && entry.quantity <= 99
      && (entry.previousQuantity === undefined
        || (Number.isInteger(entry.previousQuantity)
          && entry.previousQuantity >= 0
          && entry.previousQuantity <= 99))
      && typeof entry.timestamp === 'string'
      && !Number.isNaN(Date.parse(entry.timestamp))
    ));

    return {
      entries: entries.slice(0, MAX_CART_HISTORY),
      error: entries.length === parsedHistory.length
        ? ''
        : 'Algumas movimentações inválidas foram removidas do histórico.'
    };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { entries: [], error: 'Não foi possível ler o histórico salvo.' };
    }
    if (error instanceof DOMException) {
      return { entries: [], error: 'O navegador bloqueou o acesso ao histórico do carrinho.' };
    }
    throw error;
  }
}

const categories = [
  {
    id: 'artigos-airsoft',
    name: 'Artigos de Airsoft',
    eyebrow: '01 / EQUIPAMENTOS',
    icon: Crosshair,
    description: 'Equipamentos e acessórios para a prática de airsoft, sujeitos à disponibilidade e à verificação dos requisitos legais aplicáveis.',
    items: ['Equipamentos de airsoft', 'Carregadores e acessórios', 'Peças e componentes']
  },
  {
    id: 'vestimentas',
    name: 'Vestimentas',
    eyebrow: '02 / VESTUÁRIO',
    icon: Shirt,
    description: 'Roupas e itens usados no corpo para compor sua preparação e conforto em campo.',
    items: ['Camisas e camisetas', 'Calças e bermudas', 'Jaquetas e camadas externas', 'Coletes', 'Botas e calçados', 'Bonés e chapéus']
  },
  {
    id: 'protecao',
    name: 'Proteção',
    eyebrow: '03 / SEGURANÇA',
    icon: ShieldCheck,
    description: 'Equipamentos de proteção para ajudar a praticar o esporte com mais segurança.',
    items: ['Luvas', 'Capacetes', 'Óculos de proteção', 'Máscaras de proteção']
  },
  {
    id: 'bbs-consumiveis',
    name: 'BBs e consumíveis',
    eyebrow: '04 / CONSUMÍVEIS',
    icon: Package,
    description: 'Itens de consumo e munição esportiva para airsoft. Consulte a equipe sobre compatibilidade e disponibilidade.',
    items: ['BBs para airsoft', 'Gases e consumíveis', 'Itens de reposição de uso recorrente']
  },
  {
    id: 'manutencao',
    name: 'Manutenção',
    eyebrow: '05 / ASSISTÊNCIA',
    icon: Wrench,
    description: 'Informe qual equipamento precisa de atenção e o serviço desejado. A equipe responsável dará continuidade pelo WhatsApp.',
    items: []
  }
];

const productTemplates = categories
  .filter((category) => ['vestimentas', 'protecao', 'bbs-consumiveis'].includes(category.id))
  .flatMap((category) => Array.from({ length: 3 }, (_, index) => ({
    id: `template-${category.id}-${index + 1}`,
    categoryId: category.id,
    name: `Espaço para cadastro ${index + 1}`,
    description: 'Adicione foto, nome, descrição e preço para preencher este cartão.',
    price: '',
    installment: '',
    image: '',
    isTemplate: true
  })));


const maintenanceEquipment = [
  'Rifle elétrico (AEG)',
  'Pistola a gás (GBB)',
  'Pistola elétrica',
  'Equipamento spring',
  'Outro equipamento'
];

const maintenanceServices = [
  'Avaliação do equipamento',
  'Revisão preventiva',
  'Reparo de funcionamento',
  'Manutenção de acessório'
];

function StoreHeader({ backHref, backLabel, cartCount }) {
  return (
    <header className="store-header">
      <a className="brand" href="/loja" aria-label="Airsoft Coliseu - catálogo">
        <img className="brand-mark" src="/favicon.png?v=3" alt="Airsoft Coliseu" />
        <span>AIRSOFT<small>COLISEU</small></span>
      </a>
      <nav className="store-header-actions" aria-label="Navegação da loja">
        <a
          className="store-cart-link"
          href="/loja/carrinho"
          aria-label={`Carrinho, ${cartCount} ${cartCount === 1 ? 'item' : 'itens'}`}
        >
          <ShoppingCart size={16} />
          <span>CARRINHO</span>
          <strong>{cartCount}</strong>
        </a>
        <a className="store-back" href={backHref}>
          <ArrowLeft size={16} />
          {backLabel}
        </a>
      </nav>
    </header>
  );
}

function StoreFooter() {
  return (
    <footer className="store-footer">
      <a className="brand" href="/loja"><img className="brand-mark" src="/favicon.png?v=3" alt="Airsoft Coliseu" /><span>AIRSOFT<small>COLISEU</small></span></a>
      <a href="/">VOLTAR À PÁGINA INICIAL</a>
      <small>© {new Date().getFullYear()} AIRSOFT COLISEU</small>
    </footer>
  );
}

function MaintenanceRequestForm() {
  const [equipment, setEquipment] = useState('');
  const [service, setService] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const details = [
      'Olá! Gostaria de consultar a equipe sobre um serviço de manutenção.',
      `Equipamento: ${equipment}`,
      `Serviço desejado: ${service}`,
      formData.get('model') && `Marca/modelo: ${formData.get('model')}`,
      formData.get('details') && `Detalhes: ${formData.get('details')}`
    ].filter(Boolean).join('\n');
    const contactWindow = window.open(
      `${CONTACT_URL}?text=${encodeURIComponent(details)}`,
      '_blank'
    );

    if (contactWindow) {
      contactWindow.opener = null;
    } else {
      window.location.assign(`${CONTACT_URL}?text=${encodeURIComponent(details)}`);
    }
  }

  return (
    <form className="maintenance-form" onSubmit={handleSubmit}>
      <fieldset>
        <legend><Crosshair size={18} /> QUAL É O SEU EQUIPAMENTO?</legend>
        <div className="maintenance-options">
          {maintenanceEquipment.map((option) => (
            <label className={`maintenance-choice${equipment === option ? ' is-selected' : ''}`} key={option}>
              <input
                type="radio"
                name="equipment"
                value={option}
                required
                checked={equipment === option}
                onChange={(event) => setEquipment(event.target.value)}
              />
              <span>{option}</span>
              {equipment === option && <Check size={16} aria-hidden="true" />}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend><Wrench size={18} /> QUAL SERVIÇO VOCÊ PROCURA?</legend>
        <div className="maintenance-options">
          {maintenanceServices.map((option) => (
            <label className={`maintenance-choice${service === option ? ' is-selected' : ''}`} key={option}>
              <input
                type="radio"
                name="service"
                value={option}
                required
                checked={service === option}
                onChange={(event) => setService(event.target.value)}
              />
              <span>{option}</span>
              {service === option && <Check size={16} aria-hidden="true" />}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="maintenance-field">
        MARCA E MODELO <span>(OPCIONAL)</span>
        <input name="model" type="text" maxLength={100} placeholder="Ex.: marca e modelo do equipamento" />
      </label>
      <label className="maintenance-field">
        CONTE UM POUCO MAIS <span>(OPCIONAL)</span>
        <textarea name="details" rows="3" maxLength={500} placeholder="Descreva brevemente o que precisa" />
      </label>
      <button className="button button-red maintenance-submit" type="submit">
        ENVIAR SOLICITAÇÃO PELO WHATSAPP <ArrowUpRight size={16} />
      </button>
      <p className="maintenance-privacy">As escolhas serão incluídas na mensagem para a equipe. Nenhum serviço é confirmado automaticamente.</p>
    </form>
  );
}

function CategoryCard({ category }) {
  const Icon = category.icon;
  return (
    <a className="store-category-link" href={`/loja/${category.id}`}>
      <Icon size={21} />
      <span>{category.name}</span>
      <ArrowUpRight size={15} />
    </a>
  );
}

function ProductCard({ product }) {
  return (
    <button
      className="store-product-card"
      type="button"
      aria-label={product.isTemplate
        ? `Abrir espaço de cadastro ${product.name}`
        : `Abrir visualização 3D de ${product.name}`}
      onClick={() => product.isTemplate
        ? window.location.assign(`/loja/produto/${product.id}`)
        : window.dispatchEvent(new CustomEvent('coliseu-open-product', { detail: product.id }))}
    >
      {product?.image ? (
        <img className="store-product-image" src={product.image} alt={product.name} />
      ) : (
        <div className="store-product-image-placeholder">
          <ImageIcon size={28} aria-hidden="true" />
          <span>{product.isTemplate ? 'ADICIONAR IMAGEM' : 'IMAGEM EM BREVE'}</span>
        </div>
      )}
      <div className="store-product-info">
        <span className="store-product-label">
          {product.isTemplate ? 'ESPAÇO PARA CADASTRO' : 'MODELO AEG'}
        </span>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <strong>{product.isTemplate ? 'Preço a definir' : `À vista: ${product.price}`}</strong>
        {product.installment && <span className="store-product-installment">{product.installment} no cartão</span>}
      </div>
    </button>
  );
}

function ProductGrid({ products }) {
  if (!products.length) {
    return null;
  }

  return (
    <div className="store-product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductDemoPage({ product, onAddToCart, onBuyNow, cartNotice }) {
  const isTemplate = product.isTemplate;

  return (
    <section className="store-product-demo">
      <p className="eyebrow"><span /> {isTemplate ? 'ESPAÇO DE CADASTRO' : 'DEMONSTRAÇÃO DO PRODUTO / AEG'}</p>
      <div className="store-product-demo-grid">
        <div className="store-product-demo-media">
          {product.image ? (
            <img className="store-product-demo-image" src={product.image} alt={product.name} />
          ) : (
            <div className="store-product-demo-image-placeholder">
              <ImageIcon size={38} aria-hidden="true" />
              <span>ADICIONAR IMAGEM DO PRODUTO</span>
            </div>
          )}
        </div>
        <div className="store-product-demo-info">
          <a className="store-product-demo-back" href={`/loja/${product.categoryId}`}>
            <ArrowLeft size={15} /> VOLTAR AOS MODELOS
          </a>
          <span className="store-product-label">
            {isTemplate ? 'PREENCHIMENTO NECESSÁRIO' : 'MODELO AEG'}
          </span>
          <h1>{product.name}</h1>
          <p className="store-product-demo-description">{product.description}</p>
          <div className="store-product-demo-price">
            {isTemplate ? (
              <strong>Preço a definir</strong>
            ) : (
              <>
                <strong>{product.price}</strong>
                <span>À vista</span>
                <span>{product.installment} no cartão</span>
              </>
            )}
          </div>
          <div className="store-product-demo-actions">
            <button
              className="button button-red"
              type="button"
              onClick={() => onBuyNow(product)}
              disabled={isTemplate}
            >
              COMPRAR AGORA <ArrowRight size={16} />
            </button>
            <button
              className="store-button-secondary"
              type="button"
              onClick={() => onAddToCart(product)}
              disabled={isTemplate}
            >
              <ShoppingCart size={16} /> ADICIONAR AO CARRINHO
            </button>
          </div>
          {cartNotice && <p className="store-cart-notice" role="status">{cartNotice}</p>}
          <p className="store-product-demo-note">
            {isTemplate
              ? 'Este cartão ainda não representa um produto à venda. Preencha os dados do produto antes de habilitar a compra.'
              : 'Consulte a equipe para confirmar a disponibilidade. O pagamento online será liberado após a configuração do checkout.'}
          </p>
        </div>
      </div>
    </section>
  );
}

function getCartHistoryDescription(entry) {
  if (entry.action === 'added') {
    return entry.previousQuantity
      ? `Unidade adicionada (${entry.previousQuantity} → ${entry.quantity})`
      : 'Adicionado ao carrinho';
  }
  if (entry.action === 'quantity_changed') {
    return `Quantidade alterada (${entry.previousQuantity} → ${entry.quantity})`;
  }
  return `Removido do carrinho (${entry.quantity} un.)`;
}

function CartHistory({ entries, products }) {
  return (
    <section className="store-cart-history" id="historico-carrinho">
      <div className="store-cart-history-heading">
        <div>
          <p className="eyebrow">ATIVIDADE SALVA NESTE NAVEGADOR</p>
          <h2>HISTÓRICO DO <em>CARRINHO.</em></h2>
        </div>
        <span>{entries.length} / {MAX_CART_HISTORY} REGISTROS</span>
      </div>
      {entries.length ? (
        <ol className="store-cart-history-list">
          {entries.map((entry) => {
            const product = products.find((item) => item.id === entry.productId);
            if (!product) {
              return null;
            }

            return (
              <li key={entry.id}>
                <div>
                  <strong>{getCartHistoryDescription(entry)}</strong>
                  <span>{product.name}</span>
                </div>
                <time dateTime={entry.timestamp}>
                  {new Date(entry.timestamp).toLocaleString('pt-BR')}
                </time>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="store-cart-history-empty">
          Produtos adicionados, quantidades alteradas e itens removidos aparecerão aqui.
        </p>
      )}
    </section>
  );
}

function CartPage({ items, historyEntries, products, onQuantityChange, onRemove }) {
  const totalInCents = items.reduce(
    (total, item) => total + getPriceInCents(item.product) * item.quantity,
    0
  );

  return (
    <section className="store-cart-page">
      <p className="eyebrow"><span /> LOJA / CARRINHO</p>
      <h1>SEU <em>CARRINHO.</em></h1>
      {!items.length ? (
        <div className="store-cart-empty">
          <ShoppingCart size={30} />
          <h2>Seu carrinho está vazio.</h2>
          <p>Escolha um modelo no catálogo para adicioná-lo ao carrinho.</p>
          <a className="button button-red" href="/loja">VER CATÁLOGO <ArrowRight size={16} /></a>
        </div>
      ) : (
        <div className="store-cart-layout">
          <div className="store-cart-items">
            {items.map(({ product, quantity }) => (
              <article className="store-cart-item" key={product.id}>
                <img src={product.image} alt={product.name} />
                <div className="store-cart-item-info">
                  <span className="store-product-label">MODELO AEG</span>
                  <h2>{product.name}</h2>
                  <strong>{product.price}</strong>
                </div>
                <div className="store-cart-item-controls" aria-label={`Quantidade de ${product.name}`}>
                  <button
                    type="button"
                    aria-label={`Diminuir quantidade de ${product.name}`}
                    onClick={() => onQuantityChange(product.id, quantity - 1)}
                    disabled={quantity <= 1}
                  >
                    <Minus size={15} />
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    aria-label={`Aumentar quantidade de ${product.name}`}
                    onClick={() => onQuantityChange(product.id, quantity + 1)}
                    disabled={quantity >= 99}
                  >
                    <Plus size={15} />
                  </button>
                  <button
                    className="store-cart-remove"
                    type="button"
                    aria-label={`Remover ${product.name} do carrinho`}
                    onClick={() => onRemove(product.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
          <aside className="store-cart-summary">
            <span className="store-product-label">RESUMO DO PEDIDO</span>
            <div>
              <span>Subtotal</span>
              <strong>{formatCurrency(totalInCents)}</strong>
            </div>
            <p>Frete e pagamento serão informados no checkout.</p>
            <a className="button button-red" href="/loja/checkout">
              CONTINUAR PARA CHECKOUT <ArrowRight size={16} />
            </a>
            <a className="store-cart-continue" href="/loja">CONTINUAR COMPRANDO</a>
          </aside>
        </div>
      )}
      <CartHistory entries={historyEntries} products={products} />
    </section>
  );
}

function CheckoutPage({ items }) {
  const totalInCents = items.reduce(
    (total, item) => total + getPriceInCents(item.product) * item.quantity,
    0
  );

  return (
    <section className="store-checkout-page">
      <p className="eyebrow"><span /> LOJA / CHECKOUT</p>
      <h1>FINALIZAR <em>PEDIDO.</em></h1>
      {!items.length ? (
        <div className="store-cart-empty">
          <p>Seu carrinho está vazio. Adicione um produto antes de continuar.</p>
          <a className="button button-red" href="/loja">VER CATÁLOGO <ArrowRight size={16} /></a>
        </div>
      ) : (
        <div className="store-checkout-layout">
          <div className="store-checkout-notice" role="status">
            <strong>CHECKOUT EM CONFIGURAÇÃO</strong>
            <p>
              A integração com o Asaas ainda não está ativa. Nenhuma cobrança será realizada até o checkout ser configurado e validado.
            </p>
            <button className="button button-red" type="button" disabled>
              PAGAMENTO ONLINE EM BREVE
            </button>
          </div>
          <aside className="store-cart-summary">
            <span className="store-product-label">SEU PEDIDO</span>
            {items.map(({ product, quantity }) => (
              <div className="store-checkout-line" key={product.id}>
                <span>{product.name} × {quantity}</span>
                <strong>{formatCurrency(getPriceInCents(product) * quantity)}</strong>
              </div>
            ))}
            <div className="store-checkout-total">
              <span>Total</span>
              <strong>{formatCurrency(totalInCents)}</strong>
            </div>
            <a className="store-cart-continue" href="/loja/carrinho">VOLTAR AO CARRINHO</a>
          </aside>
        </div>
      )}
    </section>
  );
}

function CatalogIndex({ products }) {
  return (
    <>
      <section className="store-hero">
        <p className="eyebrow"><span /> ARSENAL AIRSOFT COLISEU / ARCOVERDE — PE</p>
        <h1>LOJA <em>AIRSOFT COLISEU.</em></h1>
        <p>Confira os modelos AEG do catálogo, com fotos, descrições e preços. Consulte a equipe para confirmar a disponibilidade.</p>
        <a className="button button-red" href="#categorias">EXPLORAR CATEGORIAS <ArrowUpRight size={16} /></a>
      </section>

      <section className="store-categories" id="categorias">
        <div className="store-section-heading">
          <div>
            <p className="eyebrow">01 / CATÁLOGO</p>
            <h2>ESCOLHA SUA <em>SEÇÃO.</em></h2>
          </div>
          <span>{categories.length} CATEGORIAS</span>
        </div>
        <nav className="store-category-grid" aria-label="Categorias da loja">
          {categories.map((category) => <CategoryCard category={category} key={category.id} />)}
        </nav>
      </section>

      <section className="store-products">
        <div className="store-section-heading">
          <div>
            <p className="eyebrow">02 / PRODUTOS</p>
            <h2>DESTAQUES DO <em>CATÁLOGO.</em></h2>
          </div>
          <span>{products.length} PRODUTOS PUBLICADOS</span>
        </div>
        <ProductGrid products={products} />
      </section>

      <p className="store-legal-note">
        Valores conforme a tabela recebida. A disponibilidade e a comercialização de itens sujeitos a controle dependem de confirmação e dos requisitos legais aplicáveis.
      </p>
    </>
  );
}

function CategoryPage({ category, products }) {
  const Icon = category.icon;
  const isMaintenance = category.id === 'manutencao';
  const categoryProducts = products.filter((product) => product.categoryId === category.id);
  const categoryTemplates = productTemplates.filter((product) => product.categoryId === category.id);
  const displayedProducts = categoryProducts.length ? categoryProducts : categoryTemplates;

  return (
    <>
      <section className="store-hero store-category-hero">
        <p className="eyebrow"><span /> {category.eyebrow} / AIRSOFT COLISEU</p>
        <h1>{category.name.toUpperCase()}<em>.</em></h1>
        <p>{category.description}</p>
        <a className="button button-red" href="#conteudo-categoria">
          {isMaintenance ? 'SOLICITAR MANUTENÇÃO' : 'VER CATEGORIA'} <ArrowUpRight size={16} />
        </a>
      </section>

      <section className="store-category-detail" id="conteudo-categoria">
        <div className="store-category-detail-heading">
          <Icon className="store-category-icon" size={28} />
          <div>
            <p className="eyebrow">{category.eyebrow}</p>
            <h2>{isMaintenance ? <>FALE COM A <em>EQUIPE TÉCNICA.</em></> : <>EXPLORE A <em>CATEGORIA.</em></>}</h2>
          </div>
        </div>

        {isMaintenance ? (
          <>
            <p className="store-category-intro">Selecione o equipamento e o tipo de serviço. Ao enviar, você será direcionado ao WhatsApp da Airsoft Coliseu com essas informações preenchidas.</p>
            <MaintenanceRequestForm />
          </>
        ) : (
          <>
            <p className="store-category-intro">Confira os tipos de itens desta seção. A equipe pode confirmar disponibilidade e orientar sobre os requisitos aplicáveis.</p>
            <div className="store-item-grid">
              {category.items.map((item) => (
                <div className="store-item-card" key={item}>
                  <Icon size={19} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <section className="store-products store-category-products">
              <div className="store-section-heading">
                <div>
                  <p className="eyebrow">PRODUTOS</p>
                  <h2>ITENS DA <em>CATEGORIA.</em></h2>
                </div>
                <span>
                  {categoryProducts.length
                    ? `${categoryProducts.length} PRODUTOS`
                    : categoryTemplates.length
                      ? `${categoryTemplates.length} ESPAÇOS DE CADASTRO`
                      : '0 PRODUTOS'}
                </span>
              </div>
              <ProductGrid products={displayedProducts} />
            </section>
            {!categoryProducts.length && (
              <div className="store-availability">
                <div>
                  <strong>{categoryTemplates.length ? 'CARTÕES PRONTOS PARA CADASTRO' : 'PRODUTOS EM PREPARAÇÃO'}</strong>
                  <p>
                    {categoryTemplates.length
                      ? 'Os cartões são espaços vazios para cadastrar produtos. Compra e carrinho permanecem desativados até que os dados sejam preenchidos.'
                      : 'Nenhum produto foi publicado nesta categoria ainda. Consulte a equipe para confirmar o catálogo e a disponibilidade.'}
                  </p>
                </div>
                {!categoryTemplates.length && (
                  <a className="store-contact-link" href={CONTACT_URL} target="_blank" rel="noreferrer">
                    CONSULTAR A EQUIPE <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            )}
          </>
        )}
      </section>

      <section className="store-categories store-related-categories">
        <div className="store-section-heading">
          <div>
            <p className="eyebrow">CONTINUE EXPLORANDO</p>
            <h2>OUTRAS <em>CATEGORIAS.</em></h2>
          </div>
        </div>
        <nav className="store-category-grid" aria-label="Outras categorias da loja">
          {categories.filter((item) => item.id !== category.id).map((item) => (
            <CategoryCard category={item} key={item.id} />
          ))}
        </nav>
      </section>
      <p className="store-legal-note">Itens sujeitos a controle dependem de confirmação e da verificação dos requisitos legais aplicáveis.</p>
    </>
  );
}

export default function StorePage() {
  const [cartState, setCartState] = useState(loadCart);
  const [historyState, setHistoryState] = useState(loadCartHistory);
  const [cartNotice, setCartNotice] = useState('');
  const [viewerProduct, setViewerProduct] = useState(null);
  const [apiProducts, setApiProducts] = useState([]);
  const allProducts = [...catalogProducts, ...apiProducts];
  const storeProducts = [...allProducts, ...productTemplates];
  useEffect(() => {
    let active = true;

    async function loadPanelProducts() {
      try {
        const response = await fetch(`${API}/store/products`);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error('A API nao retornou uma lista de produtos.');
        }

        if (active) {
          setApiProducts(data.map(normalizePanelProduct));
        }
      } catch (error) {
        console.error('Erro ao carregar produtos do painel:', error);
      }
    }

    loadPanelProducts();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function openProductViewer(event) {
      const selectedProduct = allProducts.find((item) => item.id === event.detail);
      if (selectedProduct) setViewerProduct(selectedProduct);
    }
    window.addEventListener('coliseu-open-product', openProductViewer);
    return () => window.removeEventListener('coliseu-open-product', openProductViewer);
  }, [apiProducts]);
  const pathParts = window.location.pathname.replace(/\/+$/, '').split('/');
  const route = pathParts[2] || '';
  const product = route === 'produto'
    ? storeProducts.find((item) => item.id === pathParts[3])
    : null;
  const category = categories.find((item) => item.id === route);
  const cart = cartState.items;
  const cartHistory = historyState.entries;
  const cartItems = cart.map((item) => ({
    product: allProducts.find((productItem) => productItem.id === item.productId),
    quantity: item.quantity
  })).filter((item) => item.product);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  function saveCart(items) {
    setCartState({ items, error: '' });
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      return true;
    } catch (error) {
      if (!(error instanceof DOMException)) {
        throw error;
      }
      setCartState({ items, error: 'Não foi possível salvar o carrinho neste navegador.' });
      return false;
    }
  }

  function recordCartActivity(activity) {
    const timestamp = new Date().toISOString();
    const latestEntry = cartHistory[0];

    const shouldMerge =
      activity.action === 'quantity_changed' &&
      latestEntry?.action === 'quantity_changed' &&
      latestEntry?.productId === activity.productId;

    const entry = shouldMerge
      ? {
          ...latestEntry,
          quantity: activity.quantity,
          timestamp
        }
      : {
          ...activity,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          timestamp
        };

    const entries = (
      shouldMerge
        ? [entry, ...cartHistory.slice(1)]
        : [entry, ...cartHistory]
    ).slice(0, MAX_CART_HISTORY);

    setHistoryState({ entries, error: '' });

    try {
      window.localStorage.setItem(
        CART_HISTORY_STORAGE_KEY,
        JSON.stringify(entries)
      );
      return true;
    } catch (error) {
      if (!(error instanceof DOMException)) {
        throw error;
      }

      setHistoryState({
        entries,
        error: 'Não foi possível salvar o histórico neste navegador.'
      });

      return false;
    }
  }
  function addProductToCart(product) {
    if (product.isTemplate) {
      return;
    }
    const existing = cart.find((item) => item.productId === product.id);
    if (existing?.quantity >= 99) {
      setCartNotice('O limite de 99 unidades deste produto já foi atingido.');
      return;
    }

    const previousQuantity = existing?.quantity || 0;
    const quantity = previousQuantity + 1;
    const items = existing
      ? cart.map((item) => (
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
      : [...cart, { productId: product.id, quantity: 1 }];
    saveCart(items);
    recordCartActivity({
      action: 'added',
      productId: product.id,
      quantity,
      previousQuantity
    });
    setCartNotice(`${product.name} foi adicionado ao carrinho.`);
  }

  function buyProductNow(product) {
    if (product.isTemplate) {
      return;
    }
    const existing = cart.find((item) => item.productId === product.id);
    const previousQuantity = existing?.quantity || 0;
    const quantity = Math.min(previousQuantity + 1, 99);
    const items = existing
      ? cart.map((item) => (
        item.productId === product.id
          ? { ...item, quantity }
          : item
      ))
      : [...cart, { productId: product.id, quantity }];

    if (saveCart(items)) {
      if (quantity > previousQuantity) {
        recordCartActivity({
          action: 'added',
          productId: product.id,
          quantity,
          previousQuantity
        });
      }
      window.location.assign('/loja/checkout');
    }
  }

  function changeQuantity(productId, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return;
    }
    const existing = cart.find((item) => item.productId === productId);
    if (!existing || existing.quantity === quantity) {
      return;
    }
    saveCart(cart.map((item) => (
      item.productId === productId ? { ...item, quantity } : item
    )));
    recordCartActivity({
      action: 'quantity_changed',
      productId,
      quantity,
      previousQuantity: existing.quantity
    });
  }

  function removeCartItem(productId) {
    const existing = cart.find((item) => item.productId === productId);
    if (!existing) {
      return;
    }
    saveCart(cart.filter((item) => item.productId !== productId));
    recordCartActivity({
      action: 'removed',
      productId,
      quantity: existing.quantity,
      previousQuantity: existing.quantity
    });
  }

  let backHref = '/';
  let backLabel = 'VOLTAR AO INÍCIO';
  if (product) {
    backHref = `/loja/${product.categoryId}`;
    backLabel = 'VOLTAR AOS MODELOS';
  } else if (route === 'carrinho') {
    backHref = '/loja';
    backLabel = 'CONTINUAR COMPRANDO';
  } else if (route === 'checkout') {
    backHref = '/loja/carrinho';
    backLabel = 'VOLTAR AO CARRINHO';
  } else if (category) {
    backHref = '/loja';
    backLabel = 'TODAS AS CATEGORIAS';
  }

  return (
    <div className="store-page">
      <StoreHeader backHref={backHref} backLabel={backLabel} cartCount={cartCount} />
      {(cartState.error || historyState.error) && (
        <p className="store-cart-error" role="alert">
          {[cartState.error, historyState.error].filter(Boolean).join(' ')}
        </p>
      )}
      <main>
        {product ? (
          <ProductDemoPage
            product={product}
            onAddToCart={addProductToCart}
            onBuyNow={buyProductNow}
            cartNotice={cartNotice}
          />
        ) : route === 'carrinho' ? (
          <CartPage
            items={cartItems}
            historyEntries={cartHistory}
            products={allProducts}
            onQuantityChange={changeQuantity}
            onRemove={removeCartItem}
          />
        ) : route === 'checkout' ? (
          <CheckoutPage items={cartItems} />
        ) : category ? (
          <CategoryPage category={category} products={allProducts} />
        ) : route === 'produto' ? (
          <section className="store-cart-page">
            <p className="eyebrow"><span /> PRODUTO NÃO ENCONTRADO</p>
            <h1>ESTE MODELO NÃO ESTÁ <em>DISPONÍVEL.</em></h1>
            <a className="button button-red" href="/loja">VOLTAR AO CATÁLOGO <ArrowRight size={16} /></a>
          </section>
        ) : (
          <CatalogIndex products={allProducts} />
        )}
      </main>
      <StoreFooter />
      {viewerProduct && (
        <Suspense
          fallback={<div className="product-viewer-loading" role="status"><span /><strong>CARREGANDO VISUALIZADOR</strong></div>}
        >
          <ProductViewer
            product={viewerProduct}
            onClose={() => setViewerProduct(null)}
            onAddToCart={addProductToCart}
          />
        </Suspense>
      )}
    </div>
  );
}




