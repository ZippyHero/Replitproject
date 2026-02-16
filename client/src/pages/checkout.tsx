// Checkout page with billing address and Stripe payment - referenced from blueprint:javascript_stripe
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/CartContext";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { US_STATES, calculateTax, getTaxPercentage } from "@shared/taxRates";
import { useLocation } from "wouter";
import { ShoppingCart, CreditCard, MapPin } from "lucide-react";
import { Helmet } from "react-helmet-async";

interface CartItem {
  id: string;
  fileId: string;
  title: string;
  price: number;
  artistName?: string;
  thumbnailUrl?: string;
}

interface PaymentIntentResponse {
  clientSecret: string;
  tax: number;
  total: number;
}

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
const stripePromise = stripePublicKey ? loadStripe(stripePublicKey) : null;

interface BillingAddress {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
}

const CheckoutForm = ({ 
  billingAddress, 
  subtotal, 
  tax, 
  total 
}: { 
  billingAddress: BillingAddress; 
  subtotal: number; 
  tax: number; 
  total: number;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const { clearCart } = useCart();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/payment-success`,
        payment_method_data: {
          billing_details: {
            name: billingAddress.fullName,
            address: {
              line1: billingAddress.addressLine1,
              line2: billingAddress.addressLine2 || '',
              city: billingAddress.city,
              state: billingAddress.state,
              postal_code: billingAddress.zipCode,
              country: 'US',
            },
          },
        },
      },
    });

    setIsProcessing(false);

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      clearCart();
      toast({
        title: "Payment Successful",
        description: "Thank you for your purchase!",
      });
      setLocation('/');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentElement />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Tax ({getTaxPercentage(billingAddress.state)}):</span>
            <span className="font-medium">${tax.toFixed(2)}</span>
          </div>
          <div className="border-t pt-2 flex justify-between font-bold text-lg">
            <span>Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>

      <Button 
        type="submit" 
        className="w-full" 
        size="lg"
        disabled={!stripe || isProcessing}
        data-testid="button-complete-payment"
      >
        {isProcessing ? "Processing..." : `Pay $${total.toFixed(2)}`}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const { items: cart } = useCart();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [clientSecret, setClientSecret] = useState("");
  const [billingAddress, setBillingAddress] = useState<BillingAddress>({
    fullName: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: 'CA',
    zipCode: '',
  });
  const [taxAmount, setTaxAmount] = useState(0);
  const [isAddressComplete, setIsAddressComplete] = useState(false);

  // Calculate cart total (cart items don't have quantity, each item is separate)
  const subtotal = cart.reduce((sum: number, item: CartItem) => sum + item.price, 0);

  // Check if address is complete
  useEffect(() => {
    const isComplete = !!(
      billingAddress.fullName &&
      billingAddress.addressLine1 &&
      billingAddress.city &&
      billingAddress.state &&
      billingAddress.zipCode
    );
    setIsAddressComplete(isComplete);

    // Calculate tax when state changes
    if (billingAddress.state) {
      const tax = calculateTax(subtotal, billingAddress.state);
      setTaxAmount(tax);
    }
  }, [billingAddress, subtotal]);

  // Create PaymentIntent when address is complete
  useEffect(() => {
    if (!isAddressComplete || subtotal === 0) return;

    apiRequest("POST", "/api/create-payment-intent", { 
      billingAddress,
      items: cart.map((item: CartItem) => ({ fileId: item.fileId, id: item.id, title: item.title }))
    })
      .then((data) => {
        const response = data as unknown as PaymentIntentResponse;
        setClientSecret(response.clientSecret);
        setTaxAmount(response.tax);
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: "Failed to initialize payment. Please try again.",
          variant: "destructive",
        });
      });
  }, [isAddressComplete, subtotal, billingAddress]);

  // Redirect if cart is empty
  useEffect(() => {
    if (cart.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Add items to your cart before checking out",
      });
      setLocation('/public-gallery');
    }
  }, [cart, setLocation, toast]);

  if (cart.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Checkout | ArtConnect</title>
        <meta name="description" content="Complete your artwork purchase securely on ArtConnect. Safe payment processing with Stripe." />
      </Helmet>
      <Navigation />
      <AIAssistant />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Checkout</h1>
          <p className="text-gray-600">Complete your purchase</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Billing Address Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Billing Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    value={billingAddress.fullName}
                    onChange={(e) => setBillingAddress({ ...billingAddress, fullName: e.target.value })}
                    placeholder="Your full name"
                    required
                    data-testid="input-full-name"
                  />
                </div>

                <div>
                  <Label htmlFor="addressLine1">Address Line 1 *</Label>
                  <Input
                    id="addressLine1"
                    value={billingAddress.addressLine1}
                    onChange={(e) => setBillingAddress({ ...billingAddress, addressLine1: e.target.value })}
                    placeholder="123 Main Street"
                    required
                    data-testid="input-address-line-1"
                  />
                </div>

                <div>
                  <Label htmlFor="addressLine2">Address Line 2</Label>
                  <Input
                    id="addressLine2"
                    value={billingAddress.addressLine2}
                    onChange={(e) => setBillingAddress({ ...billingAddress, addressLine2: e.target.value })}
                    placeholder="Apt, Suite, etc. (optional)"
                    data-testid="input-address-line-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={billingAddress.city}
                      onChange={(e) => setBillingAddress({ ...billingAddress, city: e.target.value })}
                      placeholder="San Francisco"
                      required
                      data-testid="input-city"
                    />
                  </div>

                  <div>
                    <Label htmlFor="state">State *</Label>
                    <Select 
                      value={billingAddress.state} 
                      onValueChange={(value) => setBillingAddress({ ...billingAddress, state: value })}
                    >
                      <SelectTrigger id="state" data-testid="select-state">
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {US_STATES.map((state) => (
                          <SelectItem key={state.code} value={state.code}>
                            {state.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="zipCode">ZIP Code *</Label>
                  <Input
                    id="zipCode"
                    value={billingAddress.zipCode}
                    onChange={(e) => setBillingAddress({ ...billingAddress, zipCode: e.target.value })}
                    placeholder="94102"
                    required
                    data-testid="input-zip-code"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Cart Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5" />
                  Items ({cart.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {cart.map((item: CartItem) => (
                    <div key={item.id} className="flex justify-between items-center text-sm">
                      <div className="flex-1">
                        <p className="font-medium">{item.title}</p>
                        <p className="text-gray-500">Sold by {item.artistName || 'Artist'}</p>
                      </div>
                      <p className="font-medium">${item.price.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t">
                  <p className="text-xs text-gray-500">
                    ArtConnect acts as an intermediary marketplace. Each artwork is sold directly by the artist listed above. By completing this purchase, you agree to our{" "}
                    <a href="/terms" target="_blank" className="text-blue-600 hover:underline">Terms of Service</a>
                    {" "}and{" "}
                    <a href="/terms#payments-refunds" target="_blank" className="text-blue-600 hover:underline">Refund Policy</a>.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Form */}
          <div>
            {!stripePromise ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-gray-500">
                    Payment processing is not yet configured. Please contact support.
                  </p>
                </CardContent>
              </Card>
            ) : !isAddressComplete ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-gray-500">
                    Please complete the billing address to proceed with payment
                  </p>
                </CardContent>
              </Card>
            ) : !clientSecret ? (
              <Card>
                <CardContent className="py-12">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                    <p className="text-gray-500">Initializing payment...</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm 
                  billingAddress={billingAddress}
                  subtotal={subtotal}
                  tax={taxAmount}
                  total={subtotal + taxAmount}
                />
              </Elements>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
