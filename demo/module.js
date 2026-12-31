Module['arguments'] = [
    '-nographic', '-m', '512M', '-smp', '4', '-accel', 'tcg,thread=multi,tb-size=500',
    '-L', 'pack/',
    '-nic', 'none',
    '-kernel', 'pack/bzImage',
    '-initrd', 'pack/initramfs.cpio.gz',
    '-append', 'console=ttyS0 tsc=reliable idle=poll',
];
