import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'
import './App.css'
import { AuthProvider } from './features/auth/AuthContext'
import Login from './routes/Login'
import BranchPage from './routes/Branch'
import ProtectedRoute from './features/auth/ProtectedRoute'
import Item from './routes/Item'
import { BranchProvider } from './features/restaurant/BranchContext'
import { CartProvider } from './features/cart/CartContext'
import Cart from './routes/Cart'
import CartOverview from './routes/CartOverview'
import Checkout from './routes/Checkout'
import Orders from './routes/Orders'
import Order from './routes/Order'
import DeliverConfirmation from './features/order/DeliverConfirmation'
import Home from './routes/Home'

import OrderReportRoute from './routes/OrderReportRoute'

import TableReservation from './routes/TableReservation'
import { ReservationContextProvider } from './features/table-reservation/share-reservation/Reservation.context'
import ShareReservationVerification from './routes/ShareReservationVerification'

function App() {

  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <ReservationContextProvider>
          <CartProvider>

            <Routes>
              
                <Route path="/" element={
                  <Home/>
                } />

              <Route path="/login" element={<Login />} />

              <Route path="/cart-overview" element={
                <CartOverview />
              } />

              <Route element={<BranchProvider><Outlet /></BranchProvider>}>

                <Route path="/reservation/:reservationId" element={<TableReservation />} />
                <Route path="/reservation/share/:reservationId" element={<ShareReservationVerification />} />
              
                <Route path="/branch/:branchId" element={<BranchPage />} />
                <Route path='/item/:itemId' element={
                  <Item />
                } />

                <Route path="/cart/:branchId" element={
                  <Cart />
                } />

                <Route path="/checkout/:branchId" element={
                  <ProtectedRoute>
                    <Checkout />
                  </ProtectedRoute>
                } />

                <Route path="/orders" element={
                  <ProtectedRoute>
                    <Orders />
                  </ProtectedRoute>
                } />

                <Route path='/orders/:orderId' element={
                  <ProtectedRoute>
                    <Order />
                  </ProtectedRoute>
                } />

                <Route path='/order/confirm-delivery/:orderId' element={
                  <ProtectedRoute>
                    <DeliverConfirmation />
                  </ProtectedRoute>
                } />

                <Route path="/order/report" element={
                  <ProtectedRoute>
                    <OrderReportRoute />
                  </ProtectedRoute>
                }
                />

              </Route>
            </Routes>
            
          </CartProvider>
          </ReservationContextProvider>
        </AuthProvider>
      </BrowserRouter>
    </>
  )
}

export default App
