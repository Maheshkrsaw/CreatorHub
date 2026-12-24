import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../services/api.js';

export const fetchCurrentUser = createAsyncThunk('auth/fetchCurrentUser', async (_, { rejectWithValue }) => {
  try { const { data } = await api.get('/auth/me'); return data.user; }
  catch (error) { return rejectWithValue(error.response?.data?.message || 'Not signed in'); }
});
export const signIn = createAsyncThunk('auth/signIn', async (credentials, { rejectWithValue }) => {
  try { const { data } = await api.post('/auth/login', credentials); return data.user; }
  catch (error) { return rejectWithValue(error.response?.data?.message || 'Unable to sign in.'); }
});
export const signUp = createAsyncThunk('auth/signUp', async (details, { rejectWithValue }) => {
  try { const { data } = await api.post('/auth/register', details); return data.user; }
  catch (error) { return rejectWithValue(error.response?.data?.message || 'Unable to create account.'); }
});
export const signOut = createAsyncThunk('auth/signOut', async () => {
  await api.post('/auth/logout');
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, status: 'idle', error: null, initialized: false },
  reducers: { clearAuthError(state) { state.error = null; } },
  extraReducers(builder) {
    builder
      .addCase(fetchCurrentUser.pending, state => { state.status = 'loading'; })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => { state.user = action.payload; state.status = 'idle'; state.initialized = true; })
      .addCase(fetchCurrentUser.rejected, state => { state.user = null; state.status = 'idle'; state.initialized = true; })
      .addCase(signIn.pending, state => { state.status = 'loading'; state.error = null; })
      .addCase(signIn.fulfilled, (state, action) => { state.user = action.payload; state.status = 'idle'; state.error = null; })
      .addCase(signIn.rejected, (state, action) => { state.status = 'idle'; state.error = action.payload; })
      .addCase(signUp.pending, state => { state.status = 'loading'; state.error = null; })
      .addCase(signUp.fulfilled, (state, action) => { state.user = action.payload; state.status = 'idle'; state.error = null; })
      .addCase(signUp.rejected, (state, action) => { state.status = 'idle'; state.error = action.payload; })
      .addCase(signOut.fulfilled, state => { state.user = null; state.error = null; state.status = 'idle'; });
  },
});
export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
