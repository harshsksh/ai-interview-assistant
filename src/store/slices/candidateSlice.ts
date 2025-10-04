import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Candidate, Answer, CandidatesState } from '../../types';

const initialState: CandidatesState = {
  candidates: [],
  selectedCandidate: null,
  searchTerm: '',
  sortBy: 'score',
  sortOrder: 'desc',
};

const candidateSlice = createSlice({
  name: 'candidates',
  initialState,
  reducers: {
    addCandidate: (state, action: PayloadAction<Candidate>) => {
      state.candidates.push(action.payload);
    },
    updateCandidate: (state, action: PayloadAction<{ id: string; updates: Partial<Candidate> }>) => {
      const index = state.candidates.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.candidates[index] = { ...state.candidates[index], ...action.payload.updates };
      }
    },
    addAnswer: (state, action: PayloadAction<{ candidateId: string; answer: Answer }>) => {
      const candidate = state.candidates.find(c => c.id === action.payload.candidateId);
      if (candidate) {
        candidate.answers.push(action.payload.answer);
      }
    },
    setSelectedCandidate: (state, action: PayloadAction<Candidate | null>) => {
      state.selectedCandidate = action.payload;
    },
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
    },
    setSortBy: (state, action: PayloadAction<'score' | 'name' | 'date'>) => {
      state.sortBy = action.payload;
    },
    setSortOrder: (state, action: PayloadAction<'asc' | 'desc'>) => {
      state.sortOrder = action.payload;
    },
    completeInterview: (state, action: PayloadAction<{ candidateId: string; finalScore: number; summary: string }>) => {
      const candidate = state.candidates.find(c => c.id === action.payload.candidateId);
      if (candidate) {
        candidate.interviewStatus = 'completed';
        candidate.finalScore = action.payload.finalScore;
        candidate.summary = action.payload.summary;
        candidate.endTime = new Date();
      }
    },
  },
});

export const {
  addCandidate,
  updateCandidate,
  addAnswer,
  setSelectedCandidate,
  setSearchTerm,
  setSortBy,
  setSortOrder,
  completeInterview,
} = candidateSlice.actions;

export default candidateSlice.reducer;