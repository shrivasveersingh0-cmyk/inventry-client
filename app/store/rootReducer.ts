// =============================
// store/rootReducer.ts
// Combine reducers here
// =============================
import { combineReducers } from 'redux';
import authReducer from '../../app/features/auth/authSlice';
import enquiriyReducer from '../../app/features/enquiry/enquirySlice';
import designReducer from '../../app/features/design/designSlice';
import printReducer from '../../app/features/print/printSlice';
import adminReducer from '../../app/features/admin/adminSlice';
import reportReducer from '../../app/features/report/reportSlice';
import notificationReducer from '../../app/features/notification/notificationSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  enquiries: enquiriyReducer,
  designs: designReducer,
  print: printReducer,
  admin: adminReducer,
  report: reportReducer,
  notification: notificationReducer
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;