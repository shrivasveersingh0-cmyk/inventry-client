'use client';
import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
// import storageSession from 'redux-persist/lib/storage/session';
import rootReducer, { RootState } from './rootReducer';

const persistConfig = {
  key: 'root',
  storage: storage,
  whitelist: ['auth'], // persist non-sensitive auth state
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }), // thunk already included
  devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store);

export type AppStore = typeof store;
export type AppDispatch = typeof store.dispatch;
export type AppThunkApiConfig = { state: RootState; dispatch: AppDispatch };

export default store;