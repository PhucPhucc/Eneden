export const shop = {
  meta: {
    title: "Shop | Eneden",
    description:
      "Keepsakes from the ENEDEN journal: a flashcard deck, animal keychains and keycap keychains printed with Mekong Delta wildlife.",
  },
  eyebrow: "ENEDEN journal · Shop",
  title: "Take the delta home.",
  intro:
    "Little gifts printed with our wild friends from the Mekong Delta. Pick what you like and drop it in the basket!",
  count: "{count} products",
  note: "Every gift chips in on the conservation journey.",
  back: "Back to home",
  backToShop: "Back to the shop",
  view: "View details",
  variantsCount: "{count} options",
  outOfStock: "Sold out",
  chooseVariant: "Choose a version",
  quantity: "Quantity",
  decrease: "Decrease quantity",
  increase: "Increase quantity",
  addToCart: "Add to basket",
  descriptionTitle: "About this gift",
  fallback:
    "This product has no English copy yet, so you are reading the Vietnamese version.",
  photoLabel: "Photo {index} of {total}",
  cart: {
    open: "Open basket, {count} items",
    close: "Close basket",
    title: "Basket",
    hint: "The items you picked in the ENEDEN shop.",
    empty: "Your basket is empty. Pick a gift!",
    continue: "Browse the shop",
    remove: "Remove {name} from the basket",
    unavailable: "Temporarily sold out",
    dropped:
      "{count, plural, =1 {One item} other {# items}} in your basket {count, plural, =1 {is} other {are}} no longer sold and {count, plural, =1 {was} other {were}} removed.",
    subtotal: "Subtotal",
    checkout: "Pre-order",
    checkoutHint:
      "No payment yet. Leave your details and Eneden will get in touch to confirm the order and delivery.",
    unavailableHint: "Remove sold-out items from the basket to pre-order.",
    clear: "Empty basket",
  },
  preorder: {
    title: "Pre-order",
    intro:
      "Fill in the form below. Eneden will call or message you to confirm.",
    itemsTitle: "Your items",
    name: "Full name",
    phone: "Phone number",
    email: "Email",
    optional: "optional",
    address: "Delivery address",
    note: "Note",
    notePlaceholder: "Delivery time, a message…",
    submit: "Send pre-order",
    submitting: "Sending…",
    back: "Back to basket",
    errors: {
      required: "Please fill in this field.",
      invalid: "This does not look right.",
      too_long: "This is too long.",
      generic: "Sending failed, please try again.",
      rateLimited:
        "You just sent several orders. Please try again in a few minutes.",
      cartChanged:
        "Some items in your basket have changed. Review the basket and send again.",
      outOfStock:
        "An item just sold out. Remove it from the basket and send again.",
      notConfigured: "Pre-orders are paused for now. Please contact Eneden.",
    },
    done: {
      title: "Pre-order received!",
      body: "Your order code is {code}. Eneden will contact you by phone to confirm.",
      close: "Close",
    },
  },
} as const;
