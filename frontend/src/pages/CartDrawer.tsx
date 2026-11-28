import { Minus, Plus, Trash2, X, MessageCircle } from 'lucide-react';
import type { CartItem } from '../types';
import { buildWhatsAppUrl } from '../config';

export default function CartDrawer({
  items,
  onClose,
  onChange,
  onCheckout,
}: {
  items: CartItem[];
  onClose: () => void;
  onChange: (id: string, d: number) => void;
  onCheckout: () => void;
}) {
  const total = items.reduce(
    (s, i) =>
      s + (i.product.discountPrice ?? i.product.price) * i.quantity,
    0
  );

  const handleWhatsAppOrder = () => {
    if (items.length === 0) return;

    const orderLines = items
      .map((item, index) => {
        const price = item.product.discountPrice ?? item.product.price;
        const itemTotal = price * item.quantity;

        return `${index + 1}. ${item.product.name}
   Qty: ${item.quantity}
   Price: Rs. ${price.toLocaleString()}
   Total: Rs. ${itemTotal.toLocaleString()}`;
      })
      .join('\n\n');

    const message = `🛍️ *iNexa New Order*

Hello, I would like to place the following order:

${orderLines}

━━━━━━━━━━━━━━
*Subtotal: Rs. ${total.toLocaleString()}*

Please confirm my order.

Thank you!
iNexa`;

    const whatsappUrl = buildWhatsAppUrl(message);

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside
        className="cart-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <div>
            <span className="eyebrow">iNexa cart</span>

            <h2>
              Your Cart{' '}
              <small>
                ({items.reduce((s, i) => s + i.quantity, 0)})
              </small>
            </h2>
          </div>

          <button onClick={onClose} aria-label="Close cart">
            <X />
          </button>
        </div>

        <div className="drawer-items">
          {items.length === 0 ? (
            <div className="empty">
              <span>🛍️</span>
              <h3>Your cart is empty.</h3>
              <p>Add a product to see it here.</p>
            </div>
          ) : (
            items.map((i) => {
              const price =
                i.product.discountPrice ?? i.product.price;

              return (
                <div
                  className="drawer-item"
                  key={i.product.id}
                >
                  <img
                    src={i.product.images[0]}
                    alt={i.product.name}
                  />

                  <div>
                    <strong>{i.product.name}</strong>

                    <small>
                      Rs. {price.toLocaleString()}
                    </small>

                    <div className="qty">
                      <button
                        onClick={() =>
                          onChange(i.product.id, -1)
                        }
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>

                      <span>{i.quantity}</span>

                      <button
                        onClick={() =>
                          onChange(i.product.id, 1)
                        }
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>

                      <button
                        className="remove"
                        onClick={() =>
                          onChange(
                            i.product.id,
                            -i.quantity
                          )
                        }
                        aria-label="Remove product"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-foot">
            <div>
              <span>Subtotal</span>
              <strong>
                Rs. {total.toLocaleString()}
              </strong>
            </div>

            <p>
              Delivery fee calculated at checkout.
            </p>

            <button
              className="whatsapp-order wide"
              onClick={handleWhatsAppOrder}
            >
              <MessageCircle size={19} />
              Order via WhatsApp
            </button>

            <button
              className="primary wide"
              onClick={onCheckout}
            >
              Proceed to checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}