import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';

// A busy CI machine needs longer than the default second to draw an answer
configure({ asyncUtilTimeout: 3000 });
