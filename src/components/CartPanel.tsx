import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { cartPurchaseUrl, cartTotalCents, type CartLine } from "@/lib/cart";
import { formatPrice, productPath, type Buyer } from "@/lib/products";

export default function CartPanel({ lines, buyer, onQuantity, onClose }: { lines: CartLine[]; buyer: Buyer; onQuantity: (id: string, quantity: number) => void; onClose?: () => void }) {
  return <section aria-label="Carrinho" className="space-y-4">
    <h2 className="font-bold text-lg text-primary flex items-center gap-2"><ShoppingCart className="w-5 h-5" /> Carrinho</h2>
    {lines.length === 0 ? <p className="text-sm text-muted-foreground py-5">Seu carrinho está vazio.</p> : <ul className="divide-y divide-border">
      {lines.map(({ product, quantity, subtotalCents }) => <li key={product.id} className="py-4 space-y-2">
        <div className="flex items-start justify-between gap-2"><Link to={productPath(product)} onClick={onClose} className="font-semibold text-sm text-primary break-words min-w-0">{product.title}</Link><Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" title="Remover item" aria-label={`Remover ${product.title}`} onClick={() => onQuantity(product.id, 0)}><Trash2 className="h-4 w-4" /></Button></div>
        <p className="text-xs text-muted-foreground">{formatPrice(product.price)} por unidade</p>
        <div className="flex justify-between items-center gap-2">
          <div className="flex items-center border border-border rounded-md h-8"><Button variant="ghost" size="icon" className="h-7 w-7" title="Diminuir quantidade" aria-label={`Diminuir ${product.title}`} onClick={() => onQuantity(product.id, quantity - 1)}><Minus className="h-3 w-3" /></Button><span className="min-w-8 text-center text-sm tabular-nums">{quantity}</span><Button variant="ghost" size="icon" className="h-7 w-7" title="Aumentar quantidade" aria-label={`Aumentar ${product.title}`} onClick={() => onQuantity(product.id, quantity + 1)}><Plus className="h-3 w-3" /></Button></div>
          <span className="text-sm font-semibold tabular-nums">{formatPrice(subtotalCents / 100)}</span>
        </div>
      </li>)}
    </ul>}
    <div className="border-t border-border pt-4 flex items-center justify-between gap-2"><span className="font-semibold">Total</span><strong className="text-lg tabular-nums" aria-label="Valor total">{formatPrice(cartTotalCents(lines) / 100)}</strong></div>
    {lines.length > 0 ? <Button asChild className="w-full"><a href={cartPurchaseUrl(lines, buyer, window.location.origin)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="w-5 h-5 mr-2 shrink-0" /> SOLICITAR COMPRA</a></Button> : <Button disabled className="w-full">SOLICITAR COMPRA</Button>}
  </section>;
}