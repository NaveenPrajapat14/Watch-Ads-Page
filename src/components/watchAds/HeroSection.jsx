import PropTypes from 'prop-types'
import { Sparkles } from 'lucide-react'
import { VE_LABEL } from '../../utils/constants.js'
import ProgressBar from './ProgressBar.jsx'
import styles from './HeroSection.module.css'

/** Introduces the VE rewards program and showcases daily goal progress. */
function HeroSection({ todayEarnings, dailyGoal }) {
  return (
    <section aria-labelledby="hero-title" className={styles.hero}>
      <div className={styles.copy}>
        <span className={styles.eyebrow}>YOUR TIME, REWARDED</span>
        <h2 className={styles.title} id="hero-title">
          Earn VEs,
          <br />
          <span className={styles.titleAccent}>Real</span> Rewards
        </h2>
        <p className={styles.description}>
          Watch short advertisements and earn VEs. Convert VEs into real cash and withdraw to your linked bank account.
        </p>
        <div className={styles.progressWrap}>
          <ProgressBar
            label="Daily Earnings Progress"
            max={dailyGoal}
            showValues
            value={todayEarnings}
          />
          <p className={styles.helperText}>Keep going! You&apos;re so close to your daily goal.</p>
        </div>
      </div>

      <div className={styles.artwork} aria-hidden="true">
        <svg className={styles.illustration} role="presentation" viewBox="0 0 430 290">
          <defs>
            <linearGradient id="hero-player-gradient" x1="0" x2="1" y1="0" y2="1">
              <stop className={styles.playerGradientStart} offset="0%" />
              <stop className={styles.playerGradientEnd} offset="100%" />
            </linearGradient>
            <linearGradient id="hero-screen-gradient" x1="0" x2="1" y1="0" y2="1">
              <stop className={styles.screenGradientStart} offset="0%" />
              <stop className={styles.screenGradientEnd} offset="100%" />
            </linearGradient>
            <linearGradient id="hero-coin-gradient" x1="0" x2="1" y1="0" y2="1">
              <stop className={styles.coinGradientStart} offset="0%" />
              <stop className={styles.coinGradientEnd} offset="100%" />
            </linearGradient>
          </defs>
          <ellipse className={styles.artShadow} cx="220" cy="254" rx="152" ry="17" />
          <rect className={styles.backCard} height="137" rx="21" transform="rotate(-8 211 139)" width="238" x="92" y="71" />
          <rect className={styles.playerCard} fill="url(#hero-player-gradient)" height="168" rx="22" width="268" x="71" y="42" />
          <rect className={styles.playerEdge} height="9" rx="4.5" width="44" x="91" y="58" />
          <circle className={styles.playerDot} cx="321" cy="62" r="4" />
          <circle className={styles.playerDot} cx="337" cy="62" r="4" />
          <circle className={styles.playerDot} cx="353" cy="62" r="4" />
          <rect className={styles.screen} fill="url(#hero-screen-gradient)" height="111" rx="14" width="230" x="90" y="82" />
          <path className={styles.screenWave} d="M92 159c33-32 58 16 89-11s50-35 77-11 38 22 62-2v43H92z" />
          <circle className={styles.playButton} cx="205" cy="137" r="24" />
          <path className={styles.playIcon} d="m201 127 17 10-17 10z" />
          <g className={styles.coins}>
            <ellipse className={styles.coinSide} cx="332" cy="219" rx="38" ry="11" />
            <path className={styles.coinSide} d="M294 202v17c0 6 17 11 38 11s38-5 38-11v-17z" />
            <ellipse className={styles.coinTop} cx="332" cy="202" rx="38" ry="11" />
            <ellipse className={styles.coinSide} cx="332" cy="195" rx="31" ry="9" />
            <path className={styles.coinSide} d="M301 180v15c0 5 14 9 31 9s31-4 31-9v-15z" />
            <ellipse className={styles.coinTop} cx="332" cy="180" rx="31" ry="9" />
            <circle className={styles.coinLabelBack} cx="332" cy="202" r="8" />
            <text className={styles.coinText} dominantBaseline="middle" textAnchor="middle" x="332" y="202">VE</text>
          </g>
          <path className={styles.sparkle} d="m56 91 4 11 11 4-11 4-4 11-4-11-11-4 11-4z" />
          <path className={styles.sparkle} d="m367 102 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
          <path className={styles.sparkle} d="m70 201 2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z" />
          <circle className={styles.sparkleDot} cx="388" cy="165" r="3" />
          <circle className={styles.sparkleDot} cx="104" cy="45" r="2.5" />
        </svg>
        <span className={styles.rewardChip}>
          <Sparkles aria-hidden="true" size={15} />
          <span>Earn {VE_LABEL}</span>
        </span>
      </div>
    </section>
  )
}

HeroSection.propTypes = {
  todayEarnings: PropTypes.number.isRequired,
  dailyGoal: PropTypes.number.isRequired,
}

export default HeroSection
