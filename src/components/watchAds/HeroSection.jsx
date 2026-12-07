import PropTypes from 'prop-types'
import { ArrowDown, Sparkles } from 'lucide-react'
import { heroIllustration } from '../../assets/index.js'
import { VE_LABEL } from '../../utils/constants.js'
import ProgressBar from './ProgressBar.jsx'
import styles from './HeroSection.module.css'

/** Introduces the VE rewards program and showcases daily goal progress. */
function HeroSection({ todayEarnings, dailyGoal, dailyProgress, remainingAds }) {
  return (
    <section aria-labelledby="hero-title" className={styles.hero}>
      <div className={styles.copy}>
        <span className={styles.eyebrow}>YOUR TIME, REWARDED</span>
        <h2 className={styles.title} id="hero-title">
          Earn VEs,
          <br />
          <span className={styles.titleAccent}>Real Rewards</span>
        </h2>
        <p className={styles.description}>
          Watch short advertisements and earn VEs. Convert VEs into real cash and withdraw to your linked bank account.
        </p>
        <div className={styles.progressWrap}>
          <ProgressBar
            label="Daily Earnings Progress"
            max={dailyGoal}
            progressPercent={dailyProgress * 100}
            showValues
            value={todayEarnings}
          />
          <p className={styles.helperText}>
            {remainingAds > 0
              ? 'Keep going! You’re so close to your daily goal.'
              : 'You’ve reached today’s ad limit. New ads unlock after midnight.'}
          </p>
        </div>
        {remainingAds > 0 ? (
          <a className={styles.startButton} href="#available-ads">
            Start Watching
            <ArrowDown aria-hidden="true" size={17} />
          </a>
        ) : (
          <span aria-disabled="true" className={`${styles.startButton} ${styles.startButtonDisabled}`} role="status">
            Daily limit reached
          </span>
        )}
      </div>

      <div className={styles.artwork}>
        <img
          alt="Purple video player surrounded by glowing VE coins and golden sparkles"
          className={styles.illustration}
          height="768"
          loading="eager"
          src={heroIllustration}
          width="1152"
        />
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
  dailyProgress: PropTypes.number.isRequired,
  remainingAds: PropTypes.number.isRequired,
}

export default HeroSection
