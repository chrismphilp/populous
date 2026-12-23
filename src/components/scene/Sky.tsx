import styles from "./Sky.module.css";

export function Sky() {
  return (
    <div className={styles.sky} aria-hidden="true">
      <div className={styles.stratosphere} />
      <div className={styles.clouds} />
      <div className={styles.ship} />
      <div className={styles.horizon} />
      <div className={styles.outpost} />
      <div className={styles.surveyor} />
    </div>
  );
}
