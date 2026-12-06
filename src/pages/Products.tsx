import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ImagePlus, Loader2, ShoppingBag, ShoppingCart, UserRound, ArrowLeft, RefreshCw, Hospital } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import BuyerRegistration from "@/components/BuyerRegistration";
import ProductGallery from "@/components/ProductGallery";
import ShareButton from "@/components/ShareButton";
import { PUBLIC_SITE_ORIGIN } from "@/lib/sharing";
import CartPanel from "@/components/CartPanel";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { productImages, catalogPath, catalogSlots, formatPrice, loadProducts, productPath, readBuyer, type Buyer, type Product, type CatalogCategory } from "@/lib/products";
import { CART_SESSION_KEY, cartLines, cartTotalCents, cartPurchaseUrl, changeCartQuantity, readCart } from "@/lib/cart";
import { toast } from "sonner";

const Products = ({ category = "products" }: { category?: CatalogCategory }) => {
  const { id } = useParams();
  const [buyer, setBuyer] = useState<Buyer | null>(readBuyer);
  const [registering, setRegistering] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [urls, setUrls] = useState<Record<string, string | null>>({});
  const [images, setImages] = useState<Record<string, string | null>>({});
  const [cart, setCart] = useState(readCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const hospital = category === "hospital";
  const title = hospital ? "MANUTENÇÃO HOSPITALAR" : "Produtos";
  const action = hospital ? "FAZER ORÇAMENTO" : "Comprar";
  const listed = products.filter((product) => product.category === category);
  const selected = listed.find((product) => product.id === id);
  const lines = cartLines(cart, products);

  const load = async () => {
    setError(false);
    try {
      const result = await loadProducts("all");
      setProducts(result.products); setUrls(result.urls); setImages(result.images);
      setCart((items) => items.filter((item) => result.products.some((product) => product.id === item.id)));
    } catch { setError(true); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    void load();
    const timer = window.setInterval(() => { void load(); }, 50 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    try { sessionStorage.setItem(CART_SESSION_KEY, JSON.stringify(cart)); }
    catch { toast.error("Não foi possível guardar o carrinho nesta sessão."); }
  }, [cart]);
  useEffect(() => { window.scrollTo(0, 0); setCartOpen(false); }, [id, category]);

  const quantity = (productId: string, value: number) => setCart((items) => changeCartQuantity(items, productId, value));
  const add = (product: Product) => {
    setCart((items) => changeCartQuantity(items, product.id, (items.find((item) => item.id === product.id)?.quantity ?? 0) + 1));
    toast.success(`${product.title} adicionado ao carrinho.`);
    if (window.innerWidth < 1024) setCartOpen(true);
  };
  const image = (product: Product, className: string) => urls[product.id]
    ? <img src={urls[product.id] ?? undefined} alt={product.title} className={className} />
    : <ImagePlus className="w-9 h-9 text-muted-foreground" />;
  const related = id && <section className="border-t border-border pt-6 mt-6" aria-label={hospital ? "Outros serviços" : "Outros produtos"}>
    <h2 className="font-bold text-primary mb-4">{hospital ? "OUTROS SERVIÇOS" : "OUTROS PRODUTOS"}</h2>
    <div className="space-y-3">{listed.filter((product) => product.id !== id).map((product) => <Link key={product.id} to={productPath(product)} className="flex items-center gap-3 py-2 border-b border-border group">
      <div className="h-16 w-16 bg-muted flex items-center justify-center shrink-0 rounded-md overflow-hidden">{image(product, "w-full h-full object-contain")}</div>
      <div className="min-w-0"><h3 className="text-sm font-semibold text-primary break-words group-hover:underline">{product.title}</h3><p className="text-sm mt-1">{formatPrice(product.price)}</p></div>
    </Link>)}</div>
    {listed.filter((product) => product.id !== id).length === 0 && <p className="text-sm text-muted-foreground">Nenhum outro item disponível.</p>}
  </section>;

  return <div className="min-h-screen bg-background">
    <SiteHeader />
    <main className="container mx-auto px-4 py-8 md:py-12 pb-28 lg:pb-12">
      <Link to={id ? catalogPath(category) : "/"} className="inline-flex items-center gap-2 text-sm text-primary mb-6"><ArrowLeft className="w-4 h-4" />{id ? `Voltar para ${hospital ? "serviços" : "produtos"}` : "Voltar ao site"}</Link>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6 mb-8">
        <div><div className="flex items-center gap-3">{hospital ? <Hospital className="w-7 h-7 text-primary shrink-0" /> : <ShoppingBag className="w-7 h-7 text-primary shrink-0" />}<h1 className="text-2xl md:text-3xl font-bold text-primary break-words">{title}</h1></div><p className="mt-2 text-foreground">RP SERVIÇOS</p></div>
        {buyer && <div className="flex flex-wrap items-center gap-3"><span className="text-sm break-words">Olá, {buyer.full_name}</span><Button variant="outline" size="sm" onClick={() => setRegistering(true)}><UserRound className="w-4 h-4" /> Meu cadastro</Button></div>}
      </div>
      {loading ? <div className="py-20 flex justify-center" role="status"><Loader2 className="w-8 h-8 text-primary animate-spin" /><span className="sr-only">Carregando produtos e serviços</span></div> : error ? <div className="py-12 text-center"><p className="mb-4">Não foi possível carregar o catálogo.</p><Button onClick={load} variant="outline"><RefreshCw className="w-4 h-4" /> Tentar novamente</Button></div> : <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem] gap-8 items-start">
        <div className="min-w-0">
          {id ? selected ? <article className="space-y-6">
            <ProductGallery key={selected.id} title={selected.title} urls={productImages(selected).map((path) => images[path]).filter((url): url is string => !!url)} />
            <h2 className="text-2xl font-bold text-primary break-words">{selected.title}</h2>
            <p className="whitespace-pre-wrap break-words">{selected.description}</p>
            <p className="text-2xl font-bold">{formatPrice(selected.price)}</p>
            <div className="flex flex-wrap gap-3 items-center"><Button onClick={() => add(selected)} size="lg"><ShoppingCart className="w-5 h-5" /> {action}</Button><ShareButton path={productPath(selected)} title={selected.title} text={`${selected.description}\n${formatPrice(selected.price)}`} imageUrl={urls[selected.id]} /></div>
          </article> : <div className="py-10"><h2 className="text-xl font-bold text-primary mb-3">Item não encontrado</h2><p className="mb-4">Este item não está mais disponível.</p><Button asChild variant="outline"><Link to={catalogPath(category)}>Voltar ao catálogo</Link></Button></div> : <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {catalogSlots(listed).map((slot) => {
              const product = listed.find((item) => item.slot === slot);
              return <article key={slot} id={product ? `produto-${product.id}` : undefined} className="overflow-hidden rounded-lg border border-border bg-card flex flex-col">
                {product ? <Link to={productPath(product)} aria-label={`Ver ${product.title}`} className="aspect-[4/3] bg-muted flex items-center justify-center overflow-hidden">{image(product, "w-full h-full object-contain")}</Link> : <div className="aspect-[4/3] bg-muted flex flex-col items-center justify-center gap-3 text-muted-foreground"><ImagePlus className="w-9 h-9" /><span className="text-sm">Espaço {String(slot).padStart(2, "0")}</span></div>}
                <div className="p-4 flex flex-col flex-1 gap-3">
                  <h2 className="font-semibold text-lg text-primary break-words">{product ? <Link to={productPath(product)} className="hover:underline">{product.title}</Link> : hospital ? "Serviço em breve" : "Produto em breve"}</h2>
                  {product?.description && <p className="text-sm whitespace-pre-wrap break-words line-clamp-3">{product.description}</p>}
                  <p className="text-xl font-bold mt-auto">{product ? formatPrice(product.price) : "—"}</p>
                  {product && <ShareButton path={productPath(product)} title={product.title} text={`${product.description}\n${formatPrice(product.price)}`} imageUrl={urls[product.id]} />}
                  {product ? <Button onClick={() => add(product)} className="w-full"><ShoppingCart className="w-4 h-4" /> {action}</Button> : <Button disabled className="w-full">Em breve</Button>}
                </div>
              </article>;
            })}
          </div>}
          <div className="lg:hidden">{related}</div>
        </div>
        <aside className="hidden lg:block sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto border-l border-border pl-6 pr-1" aria-label="Painel de compra"><CartPanel lines={lines} onRequest={() => { setCartOpen(false); setRegistering(true); }} onQuantity={quantity} />{related}</aside>
      </div>}
    </main>
    {!loading && !error && <>
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-background border-t border-border p-3"><Button onClick={() => setCartOpen(true)} className="w-full"><ShoppingCart className="w-5 h-5" /> Carrinho ({lines.reduce((sum, line) => sum + line.quantity, 0)}) — {formatPrice(cartTotalCents(lines) / 100)}</Button></div>
      <Sheet open={cartOpen} onOpenChange={setCartOpen}><SheetContent className="w-[calc(100%-1rem)] sm:max-w-sm overflow-y-auto"><SheetTitle className="sr-only">Seu carrinho</SheetTitle><SheetDescription className="sr-only">Itens selecionados para solicitar compra ou orçamento.</SheetDescription><CartPanel lines={lines} onRequest={() => { setCartOpen(false); setRegistering(true); }} onQuantity={quantity} onClose={() => setCartOpen(false)} /></SheetContent></Sheet>
    </>}
    {registering && <BuyerRegistration buyer={buyer} open={registering} onClose={() => setRegistering(false)} onSave={setBuyer} requestUrl={lines.length ? (contact) => cartPurchaseUrl(lines, contact, PUBLIC_SITE_ORIGIN) : undefined} />}
  </div>;
};
export default Products;
