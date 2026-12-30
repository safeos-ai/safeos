Module['arguments'] = [
    '-nographic', '-m', '512M', '-smp', '4', '-accel', 'tcg,thread=multi,tb-size=500',
    '-L', 'pack/',
    '-drive', 'if=virtio,format=raw,file=pack/rootfs.bin',
    '-kernel', 'pack/kernel.img',
    '-append', 'earlyprintk=ttyS0 console=ttyS0 root=/dev/vda loglevel=7',
];
