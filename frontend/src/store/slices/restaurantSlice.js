// restaurantSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchRestaurants = createAsyncThunk('restaurants/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const { data } = await api.get(`/restaurants?${queryString}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch restaurants');
  }
});

export const fetchRestaurant = createAsyncThunk('restaurants/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/restaurants/${id}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch restaurant');
  }
});

const restaurantSlice = createSlice({
  name: 'restaurants',
  initialState: {
    list: [],
    current: null,
    menu: [],
    loading: false,
    error: null,
    pagination: null,
    filters: { search: '', cuisine: '', isVeg: false, sort: 'default' },
  },
  reducers: {
    setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload }; },
    clearCurrent: (state) => { state.current = null; state.menu = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRestaurants.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchRestaurants.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.restaurants;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchRestaurants.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchRestaurant.pending, (state) => { state.loading = true; })
      .addCase(fetchRestaurant.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload.restaurant;
        state.menu = action.payload.menu;
      })
      .addCase(fetchRestaurant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setFilters, clearCurrent } = restaurantSlice.actions;
export default restaurantSlice.reducer;
