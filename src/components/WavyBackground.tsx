import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export function WavyBackground() {
  return (
    <View style={styles.container} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 850" preserveAspectRatio="xMidYMid slice">
        {[
          'M -40 40 Q 100 10 200 50 T 440 40',
          'M -40 85 Q 110 55 210 95 T 440 85',
          'M -40 130 Q 95 100 195 140 T 440 130',
          'M -40 175 Q 115 145 215 185 T 440 175',
          'M -40 220 Q 100 190 200 230 T 440 220',
          'M -40 265 Q 120 235 220 275 T 440 265',
          'M -40 310 Q 90 280 190 320 T 440 310',
          'M -40 355 Q 110 325 210 365 T 440 355',
          'M -40 400 Q 105 370 205 410 T 440 400',
          'M -40 445 Q 115 415 215 455 T 440 445',
          'M -40 490 Q 95 460 195 500 T 440 490',
          'M -40 535 Q 110 505 210 545 T 440 535',
          'M -40 580 Q 100 550 200 590 T 440 580',
        ].map((d, idx) => (
          <Path
            key={idx}
            d={d}
            fill="none"
            stroke="#161619"
            strokeWidth={1.25}
            strokeOpacity={0.7}
          />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000000',
  },
});
