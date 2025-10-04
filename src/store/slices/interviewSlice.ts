import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { InterviewState, Question } from '../../types';

const initialState: InterviewState = {
  currentCandidate: null,
  isInterviewActive: false,
  currentQuestion: null,
  timeRemaining: 0,
  isPaused: false,
  showWelcomeBackModal: false,
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    startInterview: (state, action: PayloadAction<{ candidateId: string }>) => {
      state.isInterviewActive = true;
      state.isPaused = false;
      state.showWelcomeBackModal = false;
    },
    pauseInterview: (state) => {
      state.isPaused = true;
    },
    resumeInterview: (state) => {
      state.isPaused = false;
    },
    endInterview: (state) => {
      state.isInterviewActive = false;
      state.currentQuestion = null;
      state.timeRemaining = 0;
      state.isPaused = false;
    },
    setCurrentQuestion: (state, action: PayloadAction<Question>) => {
      state.currentQuestion = action.payload;
      state.timeRemaining = action.payload.timeLimit;
    },
    updateTimeRemaining: (state, action: PayloadAction<number>) => {
      state.timeRemaining = action.payload;
    },
    showWelcomeBackModal: (state) => {
      state.showWelcomeBackModal = true;
    },
    hideWelcomeBackModal: (state) => {
      state.showWelcomeBackModal = false;
    },
    setCurrentCandidate: (state, action: PayloadAction<any>) => {
      state.currentCandidate = action.payload;
    },
  },
});

export const {
  startInterview,
  pauseInterview,
  resumeInterview,
  endInterview,
  setCurrentQuestion,
  updateTimeRemaining,
  showWelcomeBackModal,
  hideWelcomeBackModal,
  setCurrentCandidate,
} = interviewSlice.actions;

export default interviewSlice.reducer;