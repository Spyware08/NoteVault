import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: undefined
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {

    setUser: (state, action) => {
      state.user = action.payload;
    },

    resolveUser: (state, action) => {
      if (state.user === undefined) {
        state.user = action.payload ?? null;
      }
    },

    logoutUser: (state) => {
      state.user = null;
    }

  }
});

export const { setUser, resolveUser, logoutUser } = userSlice.actions;

export default userSlice.reducer;