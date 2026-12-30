import { labeled } from '../core/format'

export const percentages = {
  percent: labeled('%'),
  percentunit: labeled('%', 100),
  percentpoint: labeled('%p'),
}

export const throughput = {
  reqps: labeled(' req/s'), rps: labeled(' r/s'), wps: labeled(' w/s'),
  iops: labeled(' IOPS'), ops: labeled(' ops/s'), rpm: labeled(' rpm'), rph: labeled(' rph'),
}

export const temperature = {
  celsius: labeled(' °C'), fahrenheit: labeled(' °F'), kelvin: labeled(' K'),
}

export const length = {
  m: labeled(' m'), km: labeled(' km'), cm: labeled(' cm'), mm: labeled(' mm'),
  mi: labeled(' mi'), ft: labeled(' ft'), in: labeled(' in'),
}

export const weight = {
  kg: labeled(' kg'), g: labeled(' g'), mg: labeled(' mg'), lb: labeled(' lb'), oz: labeled(' oz'),
}

export const angle = { deg: labeled('°'), rad: labeled('rad'), grad: labeled('grad') }

export const velocity = {
  'm/s': labeled(' m/s'), 'km/h': labeled(' km/h'), mph: labeled(' mph'), knot: labeled(' kn'),
}
