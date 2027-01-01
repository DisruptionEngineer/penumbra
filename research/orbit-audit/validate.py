#!/usr/bin/env python3
"""Independent numerical checks of orbit_audit.py.

Checks are deliberately "brute force" rather than reusing the analytic eclipse
fraction integrated over RAAN:

1. For a grid of beta/altitude values, compare the analytic cylindrical and
   conical-umbra eclipse fractions with dense sampling of one circular orbit.
2. At four dates through 2027, draw explicit satellite states (uniform orbital
   phase; RAAN offsets according to the baseline distribution) and test the
   vector shadow directly.  Compare with the analytic ensemble sunlit fraction.
3. Stratified Monte Carlo estimate of the annual mean sunlit fraction per shell
   versus the model time average.
4. At the worst-eclipse geometry of each shell, sample the orbit and compare the
   numerical eclipse duration with the analytic worst duration.
5. Report solar ephemeris sanity facts.

Run: python3 validate.py   (needs outputs from orbit_audit.py)
"""
from __future__ import annotations

import json
import math
import os

import numpy as np

import orbit_audit as oa

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "outputs")


def numeric_eclipse_fraction(sin_beta: float, alt_km: float, n: int,
                             conical: bool = False) -> float:
    """Brute-force eclipse fraction by sampling orbital phase uniformly."""
    r = oa.R_E + alt_km
    c = math.sqrt(max(0.0, 1.0 - sin_beta * sin_beta))
    u = np.linspace(0.0, 2.0 * math.pi, n, endpoint=False)
    # sun = (c, 0, sin_beta), orbit plane = (e1,e2); p = r(cos u, sin u, 0)
    pdot = r * c * np.cos(u)                 # p . s
    rho = r * np.sqrt(1.0 - (c * np.cos(u)) ** 2)  # distance from Sun line
    shadow = (pdot < 0.0) & (rho < oa.R_E)
    if conical:
        d = -pdot
        ru = oa.R_E - d * oa.TAN_SUN
        shadow = (pdot < 0.0) & (rho < ru)
    return float(shadow.mean())


def test_analytic_vs_sampling():
    alts = [s["alt"] for s in oa.SHELLS]
    betas = [0, 10, 20, 30, 40, 50, 55, 60, 65, 70, 75]
    n = 400_000
    max_cyl = 0.0
    max_cone = 0.0
    rows = []
    for alt in alts:
        for b in betas:
            x = math.sin(math.radians(b))
            a_cyl = float(oa.eclipse_fraction_cyl(np.array([x]), alt)[0])
            a_cone = float(oa.eclipse_fraction_cone(np.array([x]), alt)[0])
            n_cyl = numeric_eclipse_fraction(x, alt, n, conical=False)
            n_cone = numeric_eclipse_fraction(x, alt, n, conical=True)
            max_cyl = max(max_cyl, abs(a_cyl - n_cyl))
            max_cone = max(max_cone, abs(a_cone - n_cone))
            rows.append(dict(alt=alt, beta_deg=b, analytic_cyl=a_cyl, numeric_cyl=n_cyl,
                             analytic_cone=a_cone, numeric_cone=n_cone))
    return dict(max_abs_error_cyl=max_cyl, max_abs_error_cone=max_cone, rows=rows)


def sample_offsets(shell, rng: np.random.Generator, m: int) -> np.ndarray:
    """Sample RAAN offsets (deg, relative to mean-Sun RA) from baseline distribution."""
    sc = oa.SCENARIOS["baseline"]
    if shell["kind"] == "30deg":
        return rng.uniform(0.0, 360.0, m)
    spread = sc["sso_spread_deg"]
    anchors = sc["anchors_deg"]
    # equal probability for 06:00 and 18:00 anchors; uniform within +-spread
    which = rng.integers(0, len(anchors), m)
    a = np.array(anchors)[which]
    if spread <= 0:
        return a.astype(float)
    return a + rng.uniform(-spread, spread, m)


def brute_sunlit_fraction(shell, scenario, t_index, t_s, eph, rng, m=120_000):
    """Explicit state vectors + vector shadow test at one time; compare to analytic."""
    offs, w, inc, drift = oa.node_distribution(shell, scenario)
    days = (float(t_s[t_index]) - oa.EPOCH_S) / 86400.0
    # Sample from the same offset values with replacement (validates the whole geometry).
    idx = rng.choice(offs.size, size=m, p=w)
    off = offs[idx] + drift * days
    raan = (eph["ra_mean"][t_index] + off) * oa.D2R
    incr = inc * oa.D2R
    u = rng.uniform(0.0, 2.0 * math.pi, m)
    r = oa.R_E + shell["alt"]
    p = np.empty((m, 3))
    cu = np.cos(u)
    su = np.sin(u)
    co = np.cos(raan)
    so = np.sin(raan)
    p[:, 0] = r * (cu * co - su * so * math.cos(incr))
    p[:, 1] = r * (cu * so + su * co * math.cos(incr))
    p[:, 2] = r * (su * math.sin(incr))
    s = oa.sun_unit_vectors(eph)[t_index]
    pdot = np.sum(p * s, axis=1)
    rho2 = np.einsum("ij,ij->i", p, p) - pdot ** 2
    shadow = (pdot < 0) & (rho2 < oa.R_E ** 2)
    return float(1.0 - shadow.mean())


def test_ensemble_points():
    t = oa.time_grid(10)
    eph = oa.sun_ephemeris(t)
    dates = ["2027-03-20T12:00:00", "2027-06-21T12:00:00",
             "2027-09-23T00:00:00", "2027-12-21T12:00:00"]
    rng = np.random.default_rng(20261231)
    results = []
    max_err_pp = 0.0
    for ds in dates:
        target = np.datetime64(ds).astype("datetime64[s]").astype(np.int64)
        j = int(np.argmin(np.abs(t - target)))
        for shell in oa.SHELLS:
            analytic = float(oa.shell_sunlit_series(
                shell, "baseline", t[j:j + 1], {k: v[j:j + 1] for k, v in eph.items()})[0])
            brute = brute_sunlit_fraction(shell, "baseline", j, t, eph, rng, m=120_000)
            err_pp = 100.0 * (brute - analytic)
            max_err_pp = max(max_err_pp, abs(err_pp))
            results.append(dict(date=ds, shell=shell["id"], analytic=analytic,
                                brute=brute, err_pp=err_pp))
    return dict(max_abs_err_pp=max_err_pp, rows=results)


def test_annual_mean_mc():
    """Stratified Monte Carlo estimate of the annual mean sunlit fraction."""
    t = oa.time_grid(10)
    eph = oa.sun_ephemeris(t)
    rng = np.random.default_rng(314159)
    # 25 dates evenly spaced through the year x 20,000 explicit states per shell.
    js = np.linspace(0, t.size - 1, 25).astype(int)
    rows = []
    for shell in oa.SHELLS:
        offs, w, inc, drift = oa.node_distribution(shell, "baseline")
        r = oa.R_E + shell["alt"]
        incr = inc * oa.D2R
        tot = 0.0
        n_tot = 0
        for j in js:
            m = 20_000
            off = rng.choice(offs, size=m, p=w) + drift * (t[j] - oa.EPOCH_S) / 86400.0
            raan = (eph["ra_mean"][j] + off) * oa.D2R
            u = rng.uniform(0.0, 2.0 * math.pi, m)
            co = np.cos(raan)
            so = np.sin(raan)
            cu = np.cos(u)
            su = np.sin(u)
            p = np.empty((m, 3))
            p[:, 0] = r * (cu * co - su * so * math.cos(incr))
            p[:, 1] = r * (cu * so + su * co * math.cos(incr))
            p[:, 2] = r * (su * math.sin(incr))
            s = oa.sun_unit_vectors(eph)[j]
            pdot = np.sum(p * s, axis=1)
            rho2 = np.einsum("ij,ij->i", p, p) - pdot ** 2
            shadow = (pdot < 0) & (rho2 < oa.R_E ** 2)
            tot += float((1.0 - shadow.mean()) * m)
            n_tot += m
        mc_mean = tot / n_tot
        model_mean = float(oa.shell_sunlit_series(shell, "baseline", t[js], {k: v[js] for k, v in eph.items()}).mean())
        rows.append(dict(shell=shell["id"], mc_mean=mc_mean, model_mean=model_mean,
                         err_pp=100.0 * (mc_mean - model_mean)))
    return dict(max_abs_err_pp=max(abs(r["err_pp"]) for r in rows), rows=rows)


def test_worst_duration():
    """Numerically sample the worst eclipse of each shell and compare duration."""
    t = oa.time_grid(10)
    eph = oa.sun_ephemeris(t)
    rows = []
    max_err_pp = 0.0
    for shell in oa.SHELLS:
        if shell["kind"] == "30deg":
            dur_m = oa.central_eclipse_duration_s(shell["alt"])
            beta = 0.0
        else:
            offs, w, inc, drift = oa.node_distribution(shell, "baseline")
            x = oa.sin_beta_matrix(t, eph, inc, offs, drift)
            f = oa.eclipse_fraction_cyl(x, shell["alt"])
            jj = np.unravel_index(np.argmax(f), f.shape)
            beta = math.degrees(math.asin(float(x[jj])))
            dur_m = float(f[jj] * oa.orbital_period_s(shell["alt"]))
        # dense mask sampling of orbit at the worst beta
        n = 1_000_000
        nf = numeric_eclipse_fraction(math.sin(math.radians(beta)), shell["alt"], n)
        dur_n = nf * oa.orbital_period_s(shell["alt"])
        err_pp = 100.0 * (dur_n - dur_m) / 60.0
        max_err_pp = max(max_err_pp, abs(err_pp))
        rows.append(dict(shell=shell["id"], beta_deg=beta, analytic_min=dur_m / 60.0,
                         numeric_min=dur_n / 60.0, err_min=err_pp))
    return dict(max_abs_err_min=max_err_pp, rows=rows)


def main():
    with open(os.path.join(OUT, "results.json")) as fh:
        res = json.load(fh)

    solar = res["solar_facts"]
    out = {
        "solar": solar,
        "point_checks": test_analytic_vs_sampling(),
        "ensemble_points": test_ensemble_points(),
        "annual_mean_mc": test_annual_mean_mc(),
        "worst_duration": test_worst_duration(),
    }
    with open(os.path.join(OUT, "validation.json"), "w") as fh:
        json.dump(out, fh, indent=2)

    print("SOLAR:", {k: (round(v, 3) if isinstance(v, float) else v) for k, v in solar.items()})
    print("analytic vs dense sampling: max |err| cyl=%.5f cone=%.5f" % (
        out["point_checks"]["max_abs_error_cyl"], out["point_checks"]["max_abs_error_cone"]))
    print("explicit-state ensemble at 4 dates: max |err| = %.3f pp" % out["ensemble_points"]["max_abs_err_pp"])
    for r in out["ensemble_points"]["rows"]:
        if abs(r["err_pp"]) > 0.5:
            print("  large:", r)
    print("annual mean MC vs model: max |err| = %.3f pp" % out["annual_mean_mc"]["max_abs_err_pp"])
    for r in out["annual_mean_mc"]["rows"]:
        print("  S%s mc=%.5f model=%.5f err=%+.3f pp" % (r["shell"], r["mc_mean"], r["model_mean"], r["err_pp"]))
    print("worst duration numerical check: max |err| = %.3f min" % out["worst_duration"]["max_abs_err_min"])
    for r in out["worst_duration"]["rows"]:
        print("  S%s beta=%.2f analytic=%.3f min numeric=%.3f min" % (
            r["shell"], r["beta_deg"], r["analytic_min"], r["numeric_min"]))


if __name__ == "__main__":
    main()
