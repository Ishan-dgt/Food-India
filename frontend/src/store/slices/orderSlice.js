// orderSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export const placeOrder = createAsyncThunk('orders/place', async (orderData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/orders', orderData);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to place order');
  }
});

export const fetchMyOrders = createAsyncThunk('orders/fetchMy', async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const { data } = await api.get(`/orders/my-orders?${query}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const fetchOrderById = createAsyncThunk('orders/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/orders/${id}`);
    return data.order;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const cancelOrder = createAsyncThunk('orders/cancel', async ({ id, reason }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/orders/${id}/cancel`, { reason });
    toast.success('Order cancelled successfully');
    return data.order;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to cancel order');
    return rejectWithValue(err.response?.data?.message);
  }
});

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    list: [],
    current: null,
    loading: false,
    placing: false,
    error: null,
    pagination: null,
  },
  reducers: {
    updateCurrentOrder: (state, action) => {
      state.current = { ...state.current, ...action.payload };
    },
    clearCurrentOrder: (state) => { state.current = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => { state.placing = true; })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.placing = false;
        state.current = action.payload.order;
        toast.success('Order placed successfully! 🎉');
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.placing = false;
        toast.error(action.payload || 'Failed to place order');
      })
      .addCase(fetchMyOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.orders;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchMyOrders.rejected, (state) => { state.loading = false; })
      .addCase(fetchOrderById.pending, (state) => { state.loading = true; })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state) => { state.loading = false; })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.current = action.payload;
        const idx = state.list.findIndex(o => o._id === action.payload._id);
        if (idx >= 0) state.list[idx] = action.payload;
      });
  },
});

export const { updateCurrentOrder, clearCurrentOrder } = orderSlice.actions;
export default orderSlice.reducer;
