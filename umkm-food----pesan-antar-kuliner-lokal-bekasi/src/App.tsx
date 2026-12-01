/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer, Navbar, ToastBanner } from './components/Layout';
import { HomeView } from './components/HomeView';
import { ProductDetailView, SearchView } from './components/SearchAndDetailViews';
import { AuthViews } from './components/AuthViews';
import { AddressView, CartView, CheckoutView } from './components/CartCheckoutViews';
import {
  OrderCompletedView,
  OrderDeliveringView,
  OrderPreparingView,
  PaymentSuccessView,
  PaymentView,
} from './components/PaymentTrackingViews';
import {
  ChatView,
  HelpCenterView,
  OrdersHistoryView,
  ReviewView,
} from './components/OrdersReviewHelpViews';

const ViewRouter: React.FC = () => {
  const { view } = useApp();

  switch (view) {
    case 'home':
      return <HomeView />;
    case 'search':
      return <SearchView />;
    case 'detail':
      return <ProductDetailView />;
    case 'auth_login':
    case 'auth_register':
    case 'auth_otp':
    case 'auth_success':
    case 'auth_forgot':
      return <AuthViews />;
    case 'address':
      return <AddressView />;
    case 'cart':
      return <CartView />;
    case 'checkout':
      return <CheckoutView />;
    case 'payment_qris':
    case 'payment_va':
    case 'payment_expired':
      return <PaymentView />;
    case 'payment_success':
      return <PaymentSuccessView />;
    case 'order_preparing':
      return <OrderPreparingView />;
    case 'order_delivering':
      return <OrderDeliveringView />;
    case 'order_completed':
      return <OrderCompletedView />;
    case 'orders':
      return <OrdersHistoryView />;
    case 'review':
    case 'review_success':
      return <ReviewView />;
    case 'help':
      return <HelpCenterView />;
    case 'chat_cs':
    case 'chat_driver':
      return <ChatView />;
    default:
      return <HomeView />;
  }
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <div className="min-h-screen flex flex-col bg-[#FAF9EC] text-[#1C1D1D]">
          <Navbar />
          <div className="flex-1">
            <ViewRouter />
          </div>
          <Footer />
          <ToastBanner />
        </div>
      </AppProvider>
    </ErrorBoundary>
  );
}
