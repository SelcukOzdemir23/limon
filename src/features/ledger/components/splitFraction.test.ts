import { splitFraction } from './PortfolioFigure';

describe('splitFraction', () => {
  it('sets the decimals and unit apart', () => {
    expect(splitFraction('2.601.336,57 ₺')).toEqual(['2.601.336', ',57 ₺']);
    expect(splitFraction('₺2,601,336.57')).toEqual(['₺2,601,336', '.57']);
    expect(splitFraction('788,3 gr')).toEqual(['788', ',3 gr']);
    expect(splitFraction('$59,412.08')).toEqual(['$59,412', '.08']);
  });

  it('leaves thousands alone', () => {
    expect(splitFraction('1.000 gr')).toEqual(['1.000 gr', '']);
    expect(splitFraction('12')).toEqual(['12', '']);
  });
});
